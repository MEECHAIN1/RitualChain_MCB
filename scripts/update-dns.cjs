import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ อัปเดต API Key ใหม่ที่นี่
const API_KEY = process.env.DNS_API_KEY || "jF6R5RcJLrFXayBeg6Uj52UdsQnj3L"; 
const BASE_API_URL = "https://api.dnsexit.com/dns/lse.jsp";

async function updateDNS() {
  console.log("🔄 กำลังเริ่มกระบวนการอัปเดต DNS (Key Updated)...");

  const payloadPath = path.join(__dirname, '../dns-payload.json');

  if (!fs.existsSync(payloadPath)) {
    console.error("❌ ไม่พบไฟล์ dns-payload.json");
    return;
  }

  // 1. อ่านข้อมูลจากไฟล์ JSON
  let payload = JSON.parse(fs.readFileSync(payloadPath, 'utf8'));

  // ตรวจสอบความถูกต้องของ IP ในไฟล์ JSON (เผื่อลืมแก้)
  if (JSON.stringify(payload).includes("ใส่_IP_จริง")) {
    console.error("⚠️ แจ้งเตือน: กรุณาแก้ไข IP ในไฟล์ dns-payload.json ให้เป็นค่าจริงก่อนครับ");
    return;
  }

  const domain = payload.domain;
  console.log(`📄 เป้าหมายโดเมน: ${domain}`);
  console.log(`🔑 ใช้ API Key: ${API_KEY.substring(0, 5)}...`);

  // 2. สร้าง URL พร้อม Parameters (ตามคู่มือเป๊ะๆ)
  const targetUrl = `${BASE_API_URL}?apikey=${API_KEY}&domain=${domain}`;

  console.log(`📡 กำลังส่งข้อมูลไปยัง Server...`);

  try {
    // 3. ส่ง Request
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // ส่งเฉพาะข้อมูล DNS config ใน Body
      body: JSON.stringify(payload)
    });

    // 4. อ่านผลลัพธ์
    const result = await response.json();

    // ตรวจสอบผลลัพธ์ (Code 0 = Success)
    if (result.code === 0) {
      console.log("✅ อัปเดต DNS สำเร็จเรียบร้อย!");
      console.log("📝 รายละเอียด:", result.details || result.message);
    } else {
      console.error("❌ เกิดข้อผิดพลาดจาก Server:");
      console.error(result);
    }

  } catch (error) {
    console.error("❌ การเชื่อมต่อล้มเหลว:", error.message);
  }
}

updateDNS();