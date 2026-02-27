import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { defaultQrBase64, defaultStampBase64, defaultSignatureBase64, defaultCompanyLogoBase64, defaultCompanyHeaderBase64 } from './defaultAssets';
import { logger } from './logger';
import QrAsset from '../assets/qr.png.jpeg';
import StampAsset from '../assets/Round stamp.jpeg';
import SignatureAsset from '../assets/Signature.jpeg';
import LogoAsset from '../assets/Logo.png';
import HeaderAsset from '../assets/logo header.png';
const __vfs = (pdfFonts && pdfFonts.pdfMake && pdfFonts.pdfMake.vfs) || (pdfFonts && pdfFonts.vfs);
if (__vfs) { pdfMake.vfs = __vfs; }

function numberToWordsIndian(n) {
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function two(x){ return x<20 ? a[x] : b[Math.floor(x/10)] + (x%10? ' ' + a[x%10] : '') }
  function three(x){ return x? a[Math.floor(x/100)] + ' Hundred' + (x%100? ' ' + two(x%100): '') : '' }
  const crore = Math.floor(n/10000000); n%=10000000;
  const lakh = Math.floor(n/100000); n%=100000;
  const thousand = Math.floor(n/1000); n%=1000;
  const hundred = n;
  let str = '';
  if (crore) str += two(crore) + ' Crore ';
  if (lakh) str += two(lakh) + ' Lakh ';
  if (thousand) str += two(thousand) + ' Thousand ';
  if (hundred) str += three(hundred) + ' ';
  return ('Rupees ' + str.trim() + ' Only').trim();
}

function formatCurrency(v) {
  return '₹ ' + (isNaN(v) ? '0.00' : Number(v).toFixed(2));
}

let cachedQrDataUrl = '';
let cachedStampDataUrl = '';
let cachedSignatureDataUrl = '';
let cachedLogoDataUrl = '';
let cachedHeaderDataUrl = '';
let assetsInitialized = false;

async function toDataUrl(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return '';
    const blob = await resp.blob();
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

async function toTransparentDataUrl(url) {
  try {
    if (typeof document === 'undefined') {
      return await toDataUrl(url);
    }
    const resp = await fetch(url);
    if (!resp.ok) return '';
    const blob = await resp.blob();
    const img = document.createElement('img');
    const dataUrl = await new Promise(resolve => {
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve('');
            return;
          }
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            if (max >= 240 && min >= 220 && (max - min) <= 10) {
              data[i + 3] = 0;
            }
          }
          ctx.putImageData(imageData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = URL.createObjectURL(blob);
    });
    return dataUrl || '';
  } catch {
    return '';
  }
}

async function ensureDefaultAssetDataUrls() {
  if (assetsInitialized) return;
  const tasks = [
    QrAsset ? toDataUrl(QrAsset) : '',
    StampAsset ? toTransparentDataUrl(StampAsset) : '',
    SignatureAsset ? toTransparentDataUrl(SignatureAsset) : '',
    LogoAsset ? toDataUrl(LogoAsset) : '',
    HeaderAsset ? toDataUrl(HeaderAsset) : ''
  ];
  const [qr, stamp, sign, logo, header] = await Promise.all(tasks);
  cachedQrDataUrl = qr;
  cachedStampDataUrl = stamp;
  cachedSignatureDataUrl = sign;
  cachedLogoDataUrl = logo;
  cachedHeaderDataUrl = header;
  assetsInitialized = true;
}

export async function generatePDF({
  company = {
    name: 'GD Water Consult Pvt Ltd',
    address: '157/4/9, Kishangarh, Vasant Kunj, New Delhi – 110070',
    phones: '9910598304 / 9999123030',
    cin: 'U63040DL1999PTC099208',
    pan: 'AAACD8564B',
    gstin: '07AAACD8564B1ZU',
    stateCode: '07',
    sac: '998534'
  },
  assets = {},
  invoice = {
    number: 'Bill',
    date: new Date().toLocaleDateString('en-IN'),
    receiptNumber: '',
    modeOfPayment: ''
  },
  client = {
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    gstin: '',
    stateCode: ''
  },
  items = [],
  serviceType = '',
  amc = null,
  layout = {}
}) {
  await ensureDefaultAssetDataUrls();
  const margins = layout.margins || {};
  const pageMargins = [margins.left ?? 10, margins.top ?? 15, margins.right ?? 10, margins.bottom ?? 15];
  const qrImage = (assets.qrDataUrl || defaultQrBase64 || cachedQrDataUrl) || null;
  const stampImage = (assets.roundStampDataUrl || defaultStampBase64 || cachedStampDataUrl) || null;
  const signImage = (assets.signatureDataUrl || defaultSignatureBase64 || cachedSignatureDataUrl) || null;
  const companyLogoImage = (assets.companyLogoDataUrl || (company && company.logoDataUrl) || defaultCompanyLogoBase64 || cachedLogoDataUrl) || null;
  const companyHeaderImage = (assets.companyHeaderDataUrl || (company && company.headerDataUrl) || defaultCompanyHeaderBase64 || cachedHeaderDataUrl) || null;
  const autoNumber = () => {
    const d = new Date();
    const y = String(d.getFullYear());
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const rnd = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return 'GDW-INV-' + y + m + day + '-' + hh + mm + '-' + rnd;
  };
  const autoReceipt = () => {
    const d = new Date();
    const y = String(d.getFullYear());
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const rnd = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return 'GDW-REC-' + y + m + day + '-' + hh + mm + '-' + rnd;
  };
  const invoiceNumber = (invoice && invoice.number ? invoice.number : autoNumber());
  const invoiceDate = invoice && invoice.date ? invoice.date : new Date().toLocaleDateString('en-IN');
  let subtotal = 0;
  let sgstTotal = 0;
  let cgstTotal = 0;
  let igstTotal = 0;
  const itemRows = [];
  const headerRow = [
    { text: 'Particulars / Description', style: 'tableHeader' },
    { text: 'Litres', style: 'tableHeader' },
    { text: 'Price/L (₹)', style: 'tableHeader' },
    { text: 'Price/Unit', style: 'tableHeader' },
    { text: 'Units', style: 'tableHeader' },
    { text: 'Cleanings', style: 'tableHeader' },
    { text: 'Discount %', style: 'tableHeader' },
    { text: 'Taxable', style: 'tableHeader' },
    { text: 'SGST', style: 'tableHeader' },
    { text: 'CGST', style: 'tableHeader' },
    { text: 'IGST', style: 'tableHeader' },
    { text: 'Total', style: 'tableHeader' }
  ];
  itemRows.push(headerRow);
  items.forEach(it => {
    const litres = Number(it.litres || 0);
    const ppl = Number(it.pricePerLitre || 0);
    const ppu = Number(it.pricePerUnit || 0);
    const units = Number(it.units || 0);
    const dPct = Number(it.discountPercent || 0);
    const base = litres * ppl + ppu * units;
    const discountAmt = base * dPct / 100;
    const taxable = base - discountAmt;
    const sgstAmt = taxable * Number(it.sgstPercent || 0) / 100;
    const cgstAmt = taxable * Number(it.cgstPercent || 0) / 100;
    const igstAmt = taxable * Number(it.igstPercent || 0) / 100;
    const totalAmt = taxable + sgstAmt + cgstAmt + igstAmt;
    subtotal += taxable;
    sgstTotal += sgstAmt;
    cgstTotal += cgstAmt;
    igstTotal += igstAmt;
    itemRows.push([
      { text: String(it.desc || ''), style: 'normal' },
      { text: String(litres), alignment: 'right' },
      { text: formatCurrency(ppl), alignment: 'right' },
      { text: formatCurrency(ppu), alignment: 'right' },
      { text: String(units), alignment: 'right' },
      { text: String(Number(it.cleanings || 0)), alignment: 'right' },
      { text: String(dPct), alignment: 'right' },
      { text: formatCurrency(taxable), alignment: 'right' },
      { text: formatCurrency(sgstAmt), alignment: 'right' },
      { text: formatCurrency(cgstAmt), alignment: 'right' },
      { text: formatCurrency(igstAmt), alignment: 'right' },
      { text: formatCurrency(totalAmt), alignment: 'right' }
    ]);
  });
  const grandTotal = subtotal + sgstTotal + cgstTotal + igstTotal;
  const amountWords = numberToWordsIndian(Math.round(grandTotal));
  const docDefinition = {
    pageSize: 'A4',
    pageMargins,
    content: [
      { text: 'Tax Invoice', style: 'title', alignment: 'center', margin: [0, 0, 0, 4] },
      {
        columns: [
          { width: '*', text: '' },
          {
            width: 'auto',
            stack: [
              companyLogoImage ? { image: companyLogoImage, width: 120, alignment: 'right', margin: [0, 0, 0, 4] } : { text: '' },
              companyHeaderImage ? { image: companyHeaderImage, width: 240, alignment: 'right' } : { text: 'GD Water Consult Pvt Ltd', style: 'logoText', alignment: 'right' }
            ],
            alignment: 'right'
          }
        ],
        margin: [0, 0, 0, 8]
      },
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: 'Client Details', style: 'sectionHeader' },
              { text: 'Name: ' + (client.name || ''), style: 'normal' },
              { text: 'Address: ' + (client.address || ''), style: 'normal' },
              { text: 'City: ' + (client.city || ''), style: 'normal' },
              { text: 'State: ' + (client.state || ''), style: 'normal' },
              { text: 'Pincode: ' + (client.pincode || ''), style: 'normal' },
              { text: 'GSTIN: ' + (client.gstin || ''), style: 'normal' },
              { text: 'State Code: ' + (client.stateCode || ''), style: 'normal' }
            ]
          },
          {
            width: '*',
            stack: [
              { text: 'Company Details', style: 'sectionHeader' },
              { text: 'Name: ' + (company.name || ''), style: 'normal' },
              { text: 'Address: ' + (company.address || ''), style: 'normal' },
              { text: 'Phone: ' + (company.phones || ''), style: 'normal' },
              { text: 'CIN: ' + (company.cin || ''), style: 'normal' },
              { text: 'PAN: ' + (company.pan || ''), style: 'normal' },
              { text: 'GSTIN: ' + (company.gstin || ''), style: 'normal' },
              { text: 'State Code: ' + (company.stateCode || ''), style: 'normal' },
              { text: 'SAC: ' + (company.sac || ''), style: 'normal' }
            ],
            alignment: 'right'
          }
        ]
      },
      {
        table: {
          widths: ['*', '*'],
          body: [
            [{ text: 'Invoice No: ' + invoiceNumber, style: 'normal' }, { text: 'Invoice Date: ' + invoiceDate, style: 'normal' }],
            [{ text: 'Receipt No: ' + autoReceipt(), style: 'normal' }, { text: 'Payment Mode: ' + (invoice.modeOfPayment || ''), style: 'normal' }]
          ]
        },
        layout: 'noBorders',
        margin: [0, 8, 0, 8]
      },
      {
        table: {
          headerRows: 1,
          widths: layout.table && Array.isArray(layout.table.columnWidths) ? layout.table.columnWidths : ['*','auto','auto','auto','auto','auto','auto','auto','auto','auto','auto','auto'],
          body: itemRows
        },
        layout: {
          fillColor: function (rowIndex) { return rowIndex === 0 ? '#eeeeee' : null; },
          hLineWidth: function () { return 0.5; },
          vLineWidth: function () { return 0.5; }
        }
      },
      {
        table: {
          widths: ['*', 'auto'],
          body: [
            [{ text: 'Subtotal', style: 'normal' }, { text: formatCurrency(subtotal), alignment: 'right' }],
            [{ text: 'SGST Total', style: 'normal' }, { text: formatCurrency(sgstTotal), alignment: 'right' }],
            [{ text: 'CGST Total', style: 'normal' }, { text: formatCurrency(cgstTotal), alignment: 'right' }],
            [{ text: 'IGST Total', style: 'normal' }, { text: formatCurrency(igstTotal), alignment: 'right' }],
            [{ text: 'Grand Total', style: 'sectionHeader' }, { text: formatCurrency(grandTotal), alignment: 'right' }]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 8, 0, 8]
      },
      { text: 'Amount in words: ' + amountWords, style: 'normal', margin: [0, 0, 0, 8] },
      (String(serviceType || '').trim().toUpperCase() === 'EAMC' && amc && Array.isArray(amc.nextDates) && amc.nextDates.length > 0) ? {
        stack: [
          { text: 'AMC Schedule', style: 'sectionHeader' },
          {
            table: {
              widths: ['*', '*'],
              body: [
                [{ text: 'Completed Cleanings', style: 'normal' }, { text: String(amc.done || 0), alignment: 'right' }],
                [{ text: 'Total Cleanings', style: 'normal' }, { text: String(amc.total || 0), alignment: 'right' }],
                [{ text: 'Next Cleaning Dates', style: 'normal' }, { text: amc.nextDates.map((d, i) => String(i + 1) + '. ' + d).join('\n'), alignment: 'right' }]
              ]
            },
            layout: 'lightHorizontalLines'
          }
        ],
        margin: [0, 8, 0, 8]
      } : { text: '' },
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: 'Payment Information', style: 'sectionHeader', margin: [0, 0, 0, 4] },
              { text: 'All payments can be made via:', style: 'normal' },
              { text: 'razorpay.me/@gdwaterconsultprivatelimited', link: 'https://razorpay.me/@gdwaterconsultprivatelimited', color: 'blue', style: 'normal', margin: [0, 0, 0, 6] },
              { text: 'Bank Transfer Details are as follows:', style: 'normal' },
              { text: 'Beneficiary Name: GD Water Consult Pvt Ltd', style: 'normal' },
              { text: 'Beneficiary A/C no: 13452020008032', style: 'normal' },
              { text: 'Bank Name & Address: HDFC BANK LTD, S -4, GREEN PARK EXTN, NEW DELHI -110016', style: 'normal' },
              { text: 'IFSC CODE: HDFC0001345', style: 'normal', margin: [0, 0, 0, 6] },
              { text: 'Invoice payment is due within 7 days.', style: 'normal' },
              { text: 'We will charge 5% of interest per month on late payments', style: 'normal' },
              { text: 'In case the cheque is Dishonoured/ Bounces irrespective of any reason penalty amount of Rs. 500 will be charged', style: 'normal', margin: [0, 6, 0, 0] }
            ]
          },
          (function(){
            const qrValue = 'https://razorpay.me/@gdwaterconsultprivatelimited';
            const qrNode = qrImage
              ? { image: qrImage, width: 110, margin: [8, 0, 0, 8] }
              : { qr: qrValue, fit: 95, margin: [8, 0, 0, 8] };
            const stampNode = stampImage
              ? { image: stampImage, width: 110, margin: [0, 0, 0, 0] }
              : { text: '' };
            const signatureNode = signImage
              ? { image: signImage, width: 90, margin: [10, -70, 0, 0] }
              : { text: '' };
            const leftStack = (stampImage || signImage)
              ? {
                  width: 'auto',
                  stack: [stampNode, signatureNode],
                  margin: [0, 8, 8, 0]
                }
              : { width: 'auto', text: '' };
            const rightQr = { ...qrNode, alignment: 'right' };
            return {
              width: 'auto',
              columns: [leftStack, rightQr],
              columnGap: 12
            };
          })()
        ],
        margin: [0, 8, 0, 8]
      },
      { text: 'This is a computer generated invoice.', style: 'normal' },
      { text: 'Legal: Subject to Delhi jurisdiction.', style: 'normal' }
    ],
    footer: {
      columns: [
        { width: '*', text: '' },
        (function(){
          const qrValue = 'https://razorpay.me/@gdwaterconsultprivatelimited';
          return qrImage
            ? { image: qrImage, width: 95, alignment: 'right', margin: [0, 0, 10, 10] }
            : { qr: qrValue, fit: 90, alignment: 'right', margin: [0, 0, 10, 10] };
        })()
      ]
    },
    styles: {
      title: { fontSize: 16, bold: true },
      sectionHeader: { fontSize: 11, bold: true },
      tableHeader: { bold: true, fontSize: 10 },
      normal: { fontSize: 9 },
      logoText: { fontSize: 12, bold: true }
    },
    defaultStyle: { fontSize: 9 }
  };
  const nameRaw = (client && client.name ? client.name : 'Client').trim();
  const safeName = nameRaw.length ? nameRaw.replace(/\s+/g, '_').replace(/[^\w\-]+/g, '') : 'Client';
  const now = new Date();
  const ymd = String(now.getFullYear()) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
  const fileName = 'Tax_Invoice_' + safeName + '_' + ymd + '.pdf';
  let ok = false;
  try { pdfMake.createPdf(docDefinition).download(fileName); ok = true; } catch (e) { logger.error('PDF download failed', e); }
  if (!ok) {
    try { pdfMake.createPdf(docDefinition).open(); ok = true; } catch (e) { logger.error('PDF open failed', e); }
  }
  if (!ok && typeof window !== 'undefined' && window.URL) {
    try {
      pdfMake.createPdf(docDefinition).getBlob(function (blob) {
        try {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 0);
        } catch {}
      });
      ok = true;
    } catch (e) { logger.error('PDF blob download failed', e); }
  }
  if (!ok) { try { pdfMake.createPdf(docDefinition).print(); } catch (e) { logger.error('PDF print failed', e); } }
}
