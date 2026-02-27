import React, { useState, useEffect } from 'react';
import Calendar from './components/Calendar';
import EventModal from './components/EventModal';
import EventList from './components/EventList';
import TeamManagement from './components/TeamManagement';
import Logo from './assets/logo.svg';
import { MapContainer, TileLayer, CircleMarker, Polyline } from 'react-leaflet';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { collection, addDoc, onSnapshot, updateDoc, deleteDoc, doc, setDoc, runTransaction } from 'firebase/firestore';
import { logger } from './utils/logger';
import TeamEntryForm from './components/TeamEntryForm';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_APP_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_APP_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_APP_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
const BOOKING_WEBAPP_URL = import.meta.env.VITE_APP_BOOKING_SHEET_WEBAPP_URL;

async function getNextBookingId() {
  const seqRef = doc(db, 'meta', 'bookingSequence');
  const nextNumber = await runTransaction(db, async (tx) => {
    const snap = await tx.get(seqRef);
    const current = snap.exists() ? (snap.data().current || 0) : 0;
    const next = current + 1;
    tx.set(seqRef, { current: next }, { merge: true });
    return next;
  });
  const padded = String(nextNumber).padStart(7, '0');
  return `GDW-${padded}`;
}

export default function App() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(false);
  const [isFirestoreConnected, setIsFirestoreConnected] = useState(false);
  const [teams, setTeams] = useState([]);
  const [teamsConfig, setTeamsConfig] = useState({
    totalTeamsCount: 14,
    customTeams: []
  });
  const [originPoint, setOriginPoint] = useState(null);
  const [destinationPoint, setDestinationPoint] = useState(null);
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.209 });
  const [originLabel, setOriginLabel] = useState('');
  const [originQuery, setOriginQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [mapSearching, setMapSearching] = useState(false);
  const [mapSearchError, setMapSearchError] = useState('');
  const [routeDistanceKm, setRouteDistanceKm] = useState(null);
  const [routeTimeMinutes, setRouteTimeMinutes] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    let unsubscribe;
    
    try {
      setIsLoading(true);
      const envOk = Boolean(
        firebaseConfig.apiKey &&
        firebaseConfig.authDomain &&
        firebaseConfig.projectId &&
        firebaseConfig.storageBucket &&
        firebaseConfig.messagingSenderId &&
        firebaseConfig.appId
      );
      setIsFirebaseConfigured(envOk);
      logger.info('🔴 Setting up real-time listener for events...');
      const eventsCollection = collection(db, 'events');
      
      unsubscribe = onSnapshot(eventsCollection, (querySnapshot) => {
        try {
          setIsFirestoreConnected(true);
          if (querySnapshot.empty) {
            logger.info('ℹ️  No events found in Firestore');
            setEvents([]);
          } else {
            const loadedEvents = querySnapshot.docs.map(docSnapshot => {
              const data = docSnapshot.data();
              return {
                ...data,
                id: docSnapshot.id,
                date: data.date ? new Date(data.date) : new Date()
              };
            });
            logger.info('✅ Real-time update from Firestore:', loadedEvents.length, 'events');
            setEvents(loadedEvents);
          }
          setIsLoading(false);
        } catch (parseError) {
          logger.error('❌ Error processing snapshot:', parseError);
          setIsLoading(false);
        }
      }, (error) => {
        logger.error('❌ Error setting up real-time listener:', error.message);
        setIsFirestoreConnected(false);
        setIsLoading(false);
      });
      
    } catch (error) {
      logger.error('❌ Error setting up listener:', error);
      setIsFirestoreConnected(false);
      setIsLoading(false);
    }
    
    return () => {
      if (unsubscribe) {
        logger.info('🔴 Unsubscribing from real-time listener');
        unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    let unsubscribe;

    try {
      logger.info('🔴 Setting up real-time listener for clients...');
      const clientsCollection = collection(db, 'clients');

      unsubscribe = onSnapshot(clientsCollection, (querySnapshot) => {
        try {
          if (querySnapshot.empty) {
            setClients([]);
          } else {
            const loadedClients = querySnapshot.docs.map(docSnapshot => {
              const data = docSnapshot.data();
              return {
                ...data,
                id: docSnapshot.id
              };
            });
            logger.info('✅ Real-time update from Firestore for clients:', loadedClients.length, 'clients');
            setClients(loadedClients);
          }
        } catch (parseError) {
          logger.error('❌ Error processing clients snapshot:', parseError);
        }
      }, (error) => {
        logger.error('❌ Error setting up real-time listener for clients:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error setting up clients listener:', error);
    }

    return () => {
      if (unsubscribe) {
        logger.info('🔴 Unsubscribing from real-time listener for clients');
        unsubscribe();
      }
    };
  }, []);

  const handleUseCurrentLocation = () => {
    setMapSearchError('');
    if (!navigator.geolocation) {
      setMapSearchError('Geolocation is not supported in this browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setOriginPoint(coords);
        setOriginLabel('Current Location');
        setMapCenter(coords);
        setRouteCoords([]);
        setRouteDistanceKm(null);
        setRouteTimeMinutes(null);
      },
      () => {
        setMapSearchError('Unable to get current location');
      }
    );
  };

  const handleOriginSearch = async () => {
    const query = originQuery.trim();
    if (!query) return;
    setMapSearchError('');
    setMapSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Search request failed');
      }
      const results = await response.json();
      if (!Array.isArray(results) || results.length === 0) {
        setMapSearchError('No results found for this location');
        setOriginPoint(null);
        setOriginLabel('');
        setRouteCoords([]);
        setRouteDistanceKm(null);
        setRouteTimeMinutes(null);
      } else {
        const first = results[0];
        const lat = parseFloat(first.lat);
        const lon = parseFloat(first.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          const origin = { lat, lng: lon };
          setOriginPoint(origin);
          setOriginLabel(first.display_name || 'Custom origin');
          setMapCenter(origin);
          setRouteCoords([]);
          setRouteDistanceKm(null);
          setRouteTimeMinutes(null);
        } else {
          setMapSearchError('Invalid coordinates returned for this location');
          setOriginPoint(null);
          setOriginLabel('');
          setRouteCoords([]);
          setRouteDistanceKm(null);
          setRouteTimeMinutes(null);
        }
      }
    } catch {
      setMapSearchError('Unable to search location');
      setOriginPoint(null);
      setOriginLabel('');
      setRouteCoords([]);
      setRouteDistanceKm(null);
      setRouteTimeMinutes(null);
    } finally {
      setMapSearching(false);
    }
  };

  const handleMapSearch = async () => {
    const query = destinationQuery.trim();
    if (!query) return;
    setMapSearchError('');
    setMapSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Search request failed');
      }
      const results = await response.json();
      if (!Array.isArray(results) || results.length === 0) {
        setMapSearchError('No results found for this location');
        setDestinationPoint(null);
        setRouteCoords([]);
        setRouteDistanceKm(null);
        setRouteTimeMinutes(null);
      } else {
        const first = results[0];
        const lat = parseFloat(first.lat);
        const lon = parseFloat(first.lon);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          const dest = { lat, lng: lon };
          setDestinationPoint(dest);
          setMapCenter(dest);
          if (!originPoint) {
            setMapSearchError('Current location is not set');
            setRouteCoords([]);
            setRouteDistanceKm(null);
            setRouteTimeMinutes(null);
          } else {
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${originPoint.lng},${originPoint.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`;
            const routeResponse = await fetch(osrmUrl);
            if (!routeResponse.ok) {
              throw new Error('Route request failed');
            }
            const routeData = await routeResponse.json();
            if (
              routeData &&
              Array.isArray(routeData.routes) &&
              routeData.routes[0] &&
              routeData.routes[0].geometry &&
              Array.isArray(routeData.routes[0].geometry.coordinates)
            ) {
              const coords = routeData.routes[0].geometry.coordinates.map(([lng, lat]) => ({
                lat,
                lng
              }));
              setRouteCoords(coords);
              const distanceMeters = routeData.routes[0].distance || 0;
              const durationSeconds = routeData.routes[0].duration || 0;
              setRouteDistanceKm(distanceMeters / 1000);
              setRouteTimeMinutes(Math.round(durationSeconds / 60));
            } else {
              setMapSearchError('No route found between locations');
              setRouteCoords([]);
              setRouteDistanceKm(null);
              setRouteTimeMinutes(null);
            }
          }
        } else {
          setMapSearchError('Invalid coordinates returned for this location');
          setDestinationPoint(null);
          setRouteCoords([]);
          setRouteDistanceKm(null);
          setRouteTimeMinutes(null);
        }
      }
    } catch (error) {
      setMapSearchError('Unable to search location');
      setDestinationPoint(null);
      setRouteCoords([]);
      setRouteDistanceKm(null);
      setRouteTimeMinutes(null);
    } finally {
      setMapSearching(false);
    }
  };

  useEffect(() => {
    let unsubscribe;

    try {
      logger.info('🔴 Setting up real-time listener for teams config...');
      const configRef = doc(db, 'meta', 'teamsConfig');

      unsubscribe = onSnapshot(configRef, (snapshot) => {
        try {
          if (!snapshot.exists()) {
            setTeamsConfig({
              totalTeamsCount: 14,
              customTeams: []
            });
          } else {
            const data = snapshot.data();
            setTeamsConfig({
              totalTeamsCount: typeof data.totalTeamsCount === 'number' ? data.totalTeamsCount : 14,
              customTeams: Array.isArray(data.customTeams) ? data.customTeams : []
            });
          }
        } catch (parseError) {
          logger.error('❌ Error processing teams config snapshot:', parseError);
        }
      }, (error) => {
        logger.error('❌ Error setting up real-time listener for teams config:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error setting up teams config listener:', error);
    }

    return () => {
      if (unsubscribe) {
        logger.info('🔴 Unsubscribing from real-time listener for teams config');
        unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    let unsubscribe;

    try {
      logger.info('🔴 Setting up real-time listener for teams...');
      const teamsCollection = collection(db, 'teams');

      unsubscribe = onSnapshot(teamsCollection, (querySnapshot) => {
        try {
          if (querySnapshot.empty) {
            logger.info('ℹ️  No teams found in Firestore');
            setTeams([]);
          } else {
            const loadedTeams = querySnapshot.docs.map(docSnapshot => {
              const data = docSnapshot.data();
              return {
                ...data,
                id: docSnapshot.id
              };
            });
            logger.info('✅ Real-time update from Firestore for teams:', loadedTeams.length, 'teams');
            setTeams(loadedTeams);
          }
        } catch (parseError) {
          logger.error('❌ Error processing teams snapshot:', parseError);
        }
      }, (error) => {
        logger.error('❌ Error setting up real-time listener for teams:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error setting up teams listener:', error);
    }

    return () => {
      if (unsubscribe) {
        logger.info('🔴 Unsubscribing from real-time listener for teams');
        unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    const timeToMinutes = (timeStr) => {
      if (!timeStr) return null;
      const parts = timeStr.trim().split(' ');
      if (parts.length === 2) {
        const time = parts[0];
        const period = parts[1].toUpperCase();
        let [hours, minutes] = time.split(':').map(Number);
        if (period === 'PM' && hours !== 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
        return hours * 60 + (minutes || 0);
      } else {
        const [hours, minutes] = timeStr.split(':').map(Number);
        if (Number.isNaN(hours)) return null;
        return hours * 60 + (minutes || 0);
      }
    };
    const runCheck = () => {
      const changedTeams = [];
      setTeams(prev => {
        const now = new Date();
        const updated = prev.map(t => {
          if (t.status === 'working' && t.timeTo && t.date) {
            const base = new Date(t.date);
            const endTotalMin = timeToMinutes(t.timeTo);
            if (endTotalMin !== null) {
              const endHours = Math.floor(endTotalMin / 60);
              const endMinutes = endTotalMin % 60;
              const endDateTime = new Date(base);
              endDateTime.setHours(endHours, endMinutes, 0, 0);
              if (now >= endDateTime) {
                const freed = { ...t, status: 'free', timeFrom: '', timeTo: '' };
                changedTeams.push(freed);
                return freed;
              }
            }
          }
          return t;
        });
        let changed = false;
        if (updated.length === prev.length) {
          for (let i = 0; i < updated.length; i++) {
            if (
              updated[i].status !== prev[i].status ||
              updated[i].timeFrom !== prev[i].timeFrom ||
              updated[i].timeTo !== prev[i].timeTo
            ) {
              changed = true;
              break;
            }
          }
        }
        if (changed) {
          return updated;
        }
        return prev;
      });
      if (changedTeams.length > 0) {
        changedTeams.forEach(team => {
          if (!team.id) return;
          try {
            const teamRef = doc(db, 'teams', team.id);
            updateDoc(teamRef, {
              status: team.status,
              timeFrom: team.timeFrom,
              timeTo: team.timeTo
            }).catch(error => {
              logger.error('❌ Error updating team status in Firestore:', error.message);
            });
          } catch (error) {
            logger.error('❌ Error creating team reference:', error);
          }
        });
      }
    };
    runCheck();
    const interval = setInterval(runCheck, 15000);
    return () => clearInterval(interval);
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingEvent, setEditingEvent] = useState(null);
  const [showDateDetail, setShowDateDetail] = useState(false);

  const handleAddEvent = (event) => {
    if (editingEvent) {
      // Update existing event
      const updatedEvent = { ...event, id: editingEvent.id };
      const updatedEvents = events.map(e => e.id === editingEvent.id ? updatedEvent : e);
      setEvents(updatedEvents);

      try {
        const eventRef = doc(db, 'events', editingEvent.id);
        updateDoc(eventRef, {
          title: event.title,
          description: event.description,
          time: event.time,
          color: event.color,
          date: event.date.toISOString()
        }).then(() => {
          logger.info('✅ Event updated in Firestore');
        }).catch(error => {
          logger.error('❌ Error updating event in Firestore:', error.message);
        });
      } catch (error) {
        logger.error('❌ Error creating event reference:', error);
      }
      
      setEditingEvent(null);
    } else {
      // Add new event - use Firestore ID immediately
      const newEventId = Date.now().toString();
      const newEventForUI = { ...event, id: newEventId };
      const updatedEvents = [...events, newEventForUI];
      setEvents(updatedEvents);

      try {
        addDoc(collection(db, 'events'), {
          title: event.title,
          description: event.description,
          time: event.time,
          color: event.color,
          date: event.date.toISOString(),
          createdAt: new Date().toISOString()
        }).then(docRef => {
          logger.info('✅ Event saved to Firestore with ID:', docRef.id);
          // Update the ID in state with the Firestore ID
          setEvents(prev => prev.map(e => e.id === newEventId ? { ...e, id: docRef.id } : e));
        }).catch(error => {
          logger.error('❌ Error saving to Firestore:', error.message);
        });
      } catch (error) {
        logger.error('❌ Error creating add document promise:', error);
      }
    }
    setIsModalOpen(false);
  };

  const handleDeleteEvent = (id) => {
    const updatedEvents = events.filter(e => e.id !== id);
    setEvents(updatedEvents);

    try {
      const eventRef = doc(db, 'events', id);
      deleteDoc(eventRef).then(() => {
        logger.info('✅ Event deleted from Firestore');
      }).catch(error => {
        logger.error('❌ Error deleting from Firestore:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error creating event reference:', error);
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setEditingEvent(null);
    setShowDateDetail(true);
  };

  const handleAddTeamMember = async (member) => {
    const newTeamId = Date.now().toString();
    const newTeamForUI = { ...member, id: newTeamId };
    const updated = [...teams, newTeamForUI];
    setTeams(updated);
    try {
      const bookingId = await getNextBookingId();
      const teamData = {
        name: member.name,
        place: member.place,
        address: member.address,
        area: member.area,
        landmark: member.landmark,
        floor: member.floor,
        houseNo: member.houseNo,
        status: member.status,
        timeFrom: member.timeFrom,
        timeTo: member.timeTo,
        clientName: member.clientName,
        agentName: member.agentName || '',
        clientMobile: member.clientMobile,
        serviceType: member.serviceType,
        bookingStatus: member.bookingStatus || '',
        bookingId,
        employeeName1: member.employeeName1,
        helper: member.helper,
        remarks: member.remarks,
        amount: typeof member.amount === 'number' ? member.amount : null,
        paymentMode: member.paymentMode || '',
        chequeNumber: member.chequeNumber || '',
        bankName: member.bankName || '',
        tankCount: member.tankCount,
        tankCapacities: member.tankCapacities,
        date: member.date
      };
      const docRef = await addDoc(collection(db, 'teams'), teamData);
      logger.info('✅ Team saved to Firestore with ID:', docRef.id);
      const firestoreId = docRef.id;
      setTeams(prev => prev.map(t => t.id === newTeamId ? { ...t, id: firestoreId, bookingId } : t));

      if (BOOKING_WEBAPP_URL) {
        const payload = {
          bookingId,
          date: member.date || '',
          agentName: member.agentName || '',
          source: member.source || '',
          serviceType: member.serviceType || '',
          bookingStatus: member.bookingStatus || '',
          status: member.bookingStatus || '',
          remarks: member.remarks || '',
          employee: member.employeeName1 || '',
          helper: member.helper || '',
          timeSlot: member.timeFrom && member.timeTo
            ? `${member.timeFrom} - ${member.timeTo}`
            : (member.timeFrom || member.timeTo || ''),
          place: member.place || '',
          area: member.area || '',
          landmark: member.landmark || '',
          floor: member.floor || '',
          houseNo: member.houseNo || '',
          clientName: member.clientName || '',
          clientMobile: member.clientMobile || '',
          tankCapacity: Array.isArray(member.tankCapacities) && member.tankCapacities.length > 0
            ? member.tankCapacities.join(', ')
            : '',
          amount: typeof member.amount === 'number' ? member.amount : '',
          paymentType: member.paymentMode || ''
        };
        try {
          const params = new URLSearchParams();
          Object.entries(payload).forEach(([key, value]) => {
            params.append(key, String(value ?? ''));
          });
          fetch(BOOKING_WEBAPP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'
            },
            body: params.toString()
          }).catch(() => {});
        } catch {}
      }

      if (member.clientMobile) {
        try {
          const clientId = String(member.clientMobile).trim();
          const clientRef = doc(db, 'clients', clientId);
          setDoc(clientRef, {
            clientMobile: clientId,
            clientName: member.clientName || '',
            agentName: member.agentName || '',
            source: member.source || '',
            area: member.area || '',
            landmark: member.landmark || '',
            floor: member.floor || '',
            houseNo: member.houseNo || '',
            serviceType: member.serviceType || '',
            amount: typeof member.amount === 'number' ? member.amount : null,
            paymentMode: member.paymentMode || '',
            tankCount: member.tankCount ?? null,
            tankCapacities: Array.isArray(member.tankCapacities) ? member.tankCapacities : [],
            remarks: member.remarks || '',
            lastBookingDate: member.date || '',
            lastUpdatedAt: new Date().toISOString()
          }, { merge: true }).catch(error => {
            logger.error('❌ Error saving client history in Firestore:', error.message);
          });
        } catch (error) {
          logger.error('❌ Error creating client history reference:', error);
        }
      }
    } catch (error) {
      logger.error('❌ Error creating team add promise:', error);
    }
  };

  const handleRemoveTeamMember = (id) => {
    const updated = teams.filter(t => t.id !== id);
    setTeams(updated);
    try {
      const teamRef = doc(db, 'teams', id);
      deleteDoc(teamRef).then(() => {
        logger.info('✅ Team deleted from Firestore');
      }).catch(error => {
        logger.error('❌ Error deleting team from Firestore:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error creating team reference:', error);
    }
  };

  const handleUpdateTeamMember = (updatedMember) => {
    const updated = teams.map(t => t.id === updatedMember.id ? updatedMember : t);
    setTeams(updated);
    try {
      const teamRef = doc(db, 'teams', updatedMember.id);
      updateDoc(teamRef, {
        name: updatedMember.name,
        place: updatedMember.place,
        address: updatedMember.address,
        area: updatedMember.area,
        landmark: updatedMember.landmark,
        floor: updatedMember.floor,
        houseNo: updatedMember.houseNo,
        status: updatedMember.status,
        timeFrom: updatedMember.timeFrom,
        timeTo: updatedMember.timeTo,
        clientName: updatedMember.clientName,
        agentName: updatedMember.agentName || '',
        clientMobile: updatedMember.clientMobile,
        serviceType: updatedMember.serviceType,
        bookingStatus: updatedMember.bookingStatus || '',
        bookingId: updatedMember.bookingId || '',
        employeeName1: updatedMember.employeeName1,
        helper: updatedMember.helper,
        remarks: updatedMember.remarks,
        amount: typeof updatedMember.amount === 'number' ? updatedMember.amount : null,
        paymentMode: updatedMember.paymentMode || '',
        chequeNumber: updatedMember.chequeNumber || '',
        bankName: updatedMember.bankName || '',
        tankCount: updatedMember.tankCount,
        tankCapacities: updatedMember.tankCapacities,
        date: updatedMember.date
      }).then(() => {
        logger.info('✅ Team updated in Firestore');

        if (BOOKING_WEBAPP_URL) {
          const payload = {
            bookingId: updatedMember.bookingId || updatedMember.id,
            date: updatedMember.date || '',
            agentName: updatedMember.agentName || '',
            source: updatedMember.source || '',
            serviceType: updatedMember.serviceType || '',
            bookingStatus: updatedMember.bookingStatus || '',
            status: updatedMember.bookingStatus || '',
            remarks: updatedMember.remarks || '',
            employee: updatedMember.employeeName1 || '',
            helper: updatedMember.helper || '',
            timeSlot: updatedMember.timeFrom && updatedMember.timeTo
              ? `${updatedMember.timeFrom} - ${updatedMember.timeTo}`
              : (updatedMember.timeFrom || updatedMember.timeTo || ''),
            place: updatedMember.place || '',
            area: updatedMember.area || '',
            landmark: updatedMember.landmark || '',
            floor: updatedMember.floor || '',
            houseNo: updatedMember.houseNo || '',
            clientName: updatedMember.clientName || '',
            clientMobile: updatedMember.clientMobile || '',
            tankCapacity: Array.isArray(updatedMember.tankCapacities) && updatedMember.tankCapacities.length > 0
              ? updatedMember.tankCapacities.join(', ')
              : '',
            amount: typeof updatedMember.amount === 'number' ? updatedMember.amount : '',
            paymentType: updatedMember.paymentMode || ''
          };
          try {
            const params = new URLSearchParams();
            Object.entries(payload).forEach(([key, value]) => {
              params.append(key, String(value ?? ''));
            });
            fetch(BOOKING_WEBAPP_URL, {
              method: 'POST',
              mode: 'no-cors',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8'
              },
              body: params.toString()
            }).catch(() => {});
          } catch {}
        }
      }).catch(error => {
        logger.error('❌ Error updating team in Firestore:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error creating team reference:', error);
    }
  };

  const handleTotalTeamsCountChange = (nextCount) => {
    const safeCount = Math.max(7, Number.isFinite(nextCount) ? nextCount : 7);
    setTeamsConfig(prev => ({
      ...prev,
      totalTeamsCount: safeCount
    }));
    try {
      const configRef = doc(db, 'meta', 'teamsConfig');
      setDoc(configRef, { totalTeamsCount: safeCount }, { merge: true }).catch(error => {
        logger.error('❌ Error saving teams total count in Firestore:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error creating teams config reference:', error);
    }
  };

  const handleCustomTeamsChange = (nextCustomTeams) => {
    setTeamsConfig(prev => ({
      ...prev,
      customTeams: nextCustomTeams
    }));
    try {
      const configRef = doc(db, 'meta', 'teamsConfig');
      setDoc(configRef, { customTeams: nextCustomTeams }, { merge: true }).catch(error => {
        logger.error('❌ Error saving custom teams in Firestore:', error.message);
      });
    } catch (error) {
      logger.error('❌ Error creating teams config reference:', error);
    }
  };

  const selectedDateEvents = events.filter(e => 
    e.date.toDateString() === selectedDate.toDateString()
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-4">
            <img src={Logo} alt="Event Calendar" className="w-12 h-12 rounded-lg shadow-md" />
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">Event Calendar & Team Management</h1>
              <p className="text-gray-600 text-lg">Schedule, organize, and manage your teams efficiently</p>
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isFirebaseConfigured ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  Firebase {isFirebaseConfigured ? 'Configured' : 'Not Configured'}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isFirestoreConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  Firestore {isFirestoreConnected ? 'Connected' : 'Not Connected'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {!showDateDetail ? (
          <div className="max-w-5xl mx-auto">
            <div className="relative p-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 animate-scale-in">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 rounded-3xl blur opacity-20 animate-float"></div>
              <div className="relative bg-white rounded-3xl overflow-hidden">
                <Calendar 
                  events={events}
                  selectedDate={selectedDate}
                  onDateSelect={handleDateSelect}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-slide-up">
            <button
              onClick={() => setShowDateDetail(false)}
              className="group px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-bold transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/50 transform hover:scale-105 active:scale-95 relative overflow-hidden flex items-center gap-2 animate-slide-up"
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              <span className="relative group-hover:-translate-x-1 transition-transform duration-300">←</span>
              <span className="relative">Back to Calendar</span>
            </button>

            <div className="relative p-1 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-3xl blur opacity-20 animate-float"></div>
              <div className="relative bg-white rounded-3xl overflow-hidden">
                <TeamManagement 
                  selectedDate={selectedDate}
                  teams={teams}
                  clients={clients}
                  onAddTeamMember={handleAddTeamMember}
                  onRemoveTeamMember={handleRemoveTeamMember}
                  onUpdateTeamMember={handleUpdateTeamMember}
                  totalTeamsCount={teamsConfig.totalTeamsCount}
                  onTotalTeamsCountChange={handleTotalTeamsCountChange}
                  customTeams={teamsConfig.customTeams}
                  onCustomTeamsChange={handleCustomTeamsChange}
                />
              </div>
            </div>

            <div className="relative p-1 bg-gradient-to-r from-blue-500 via-green-500 to-indigo-500 rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-green-500 to-indigo-500 rounded-3xl blur opacity-20 animate-float"></div>
              <div className="relative bg-white rounded-3xl overflow-hidden p-4 space-y-4">
                <h2 className="text-lg font-bold text-gray-800">Map & Distance</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-700">Current Location</p>
                    <button
                      onClick={handleUseCurrentLocation}
                      className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg"
                    >
                      Use Current Location
                    </button>
                    <div className="flex flex-col sm:flex-row gap-2 mt-2">
                      <input
                        type="text"
                        value={originQuery}
                        onChange={(e) => setOriginQuery(e.target.value)}
                        placeholder="Search origin location"
                        className="flex-1 px-4 py-2 border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                      />
                      <button
                        onClick={handleOriginSearch}
                        disabled={mapSearching}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-sky-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {mapSearching ? 'Searching...' : 'Set Origin'}
                      </button>
                    </div>
                    {originPoint && (
                      <p className="text-xs text-gray-600">
                        {originLabel || 'Current location set'}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-700">Destination</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={destinationQuery}
                        onChange={(e) => setDestinationQuery(e.target.value)}
                        placeholder="Search destination location"
                        className="flex-1 px-4 py-2 border-2 border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                      />
                      <button
                        onClick={handleMapSearch}
                        disabled={mapSearching}
                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {mapSearching ? 'Searching...' : 'Set Destination'}
                      </button>
                    </div>
                  </div>
                </div>
                {mapSearchError && (
                  <div className="text-xs text-red-600 font-medium">
                    {mapSearchError}
                  </div>
                )}
                <div className="w-full h-72 rounded-2xl overflow-hidden border-2 border-blue-200">
                  <MapContainer
                    center={mapCenter}
                    zoom={11}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution="&copy; OpenStreetMap contributors"
                    />
                    {originPoint && (
                      <CircleMarker
                        center={originPoint}
                        radius={8}
                        pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.9 }}
                      />
                    )}
                    {destinationPoint && (
                      <>
                        <CircleMarker
                          center={destinationPoint}
                          radius={8}
                          pathOptions={{ color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.9 }}
                        />
                        {routeCoords.length > 0 && originPoint && (
                          <Polyline
                            positions={routeCoords}
                            pathOptions={{ color: '#f97316', weight: 4 }}
                          />
                        )}
                      </>
                    )}
                  </MapContainer>
                </div>
                {routeDistanceKm !== null && routeTimeMinutes !== null && (
                  <div className="text-sm text-gray-700 font-medium">
                    <p>Route distance: {routeDistanceKm.toFixed(2)} km</p>
                    <p>Approx travel time: {routeTimeMinutes} minutes</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {isModalOpen && (
          <EventModal 
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setEditingEvent(null);
            }}
            onSubmit={handleAddEvent}
            selectedDate={selectedDate}
            editingEvent={editingEvent}
          />
        )}
      </div>
    </div>
  );
}

function AppWithTeamEntry() {
  return <TeamEntryForm />;
}

export { AppWithTeamEntry };
