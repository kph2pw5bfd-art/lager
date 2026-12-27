# 1.249: Excel und Scanner erst nach dem Start laden (libs in shim.js: libXl/libScan). Läuft als letzter Patch in build.py.
import re
for u in ("https://cdn.jsdelivr.net/npm/barcode-detector@2.2.11/dist/iife/side-effects.js","https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js","https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"):
    rep('<script src="'+u+'"></script>','')
rep('if(!window.ExcelJS)','await libXl();if(!window.ExcelJS)',5)
rep('if(typeof ExcelJS==="undefined")','await libXl();if(typeof ExcelJS==="undefined")')
rep('$("#fxl").onclick=async()=>{try{','$("#fxl").onclick=async()=>{try{await libXl();')
rep('const f=e.target.files[0];if(!f)return;try{const wb=new ExcelJS.Workbook();','const f=e.target.files[0];if(!f)return;try{await libXl();const wb=new ExcelJS.Workbook();')
rep('e.target.value="";if(!f)return;try{const wb=new ExcelJS.Workbook();','e.target.value="";if(!f)return;try{await libXl();const wb=new ExcelJS.Workbook();')
# Scanner: Artikel-Scan im Retourschein, Scan-Liste (Kamera/Foto), Foto-Auswertung
rep('async function rScanCam(onHit){audioUnlock();','async function rScanCam(onHit){audioUnlock();const lib=libScan();')
rep(' if("BarcodeDetector" in window){let bd,busy=false;',' await lib;if(done)return;\n if("BarcodeDetector" in window){let bd,busy=false;')
rep('  if("BarcodeDetector" in window){stream=await','  await libScan();if("BarcodeDetector" in window){stream=await')
rep('  if("BarcodeDetector" in window){const r=await','  await libScan();if("BarcodeDetector" in window){const r=await')
rep('\n if("BarcodeDetector" in window){const r=await','\n await libScan();if("BarcodeDetector" in window){const r=await')
