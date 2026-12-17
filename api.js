// ==========================================
// BLYNK API CONFIGURATION (ROBLOX THEME)
// ==========================================
const BLYNK_CONFIG = {
    TEMPLATE_ID: "TMPL6d7-ZcAGh",
    TEMPLATE_NAME: "iot2",
    TOKEN: "3IHfjqpPLns-1HwBYA5DYSLYnHICRej5",
    BASE_URL: "https://sgp1.blynk.cloud/external/api",
    PINS: {
        LED1: "V0",
        LED2: "V1",
        TEMP1: "V2",
        HUMIDITY1: "V4",
        USER: "V6",
        PASSWORD: "V7"
    }
};

/**
 * ฟังก์ชันดึงค่าจาก Virtual Pin
 * @param {string} pin เช่น "V0", "V2", "V6"
 * @returns {Promise<string|null>}
 */
async function blynkGet(pin) {
    const url = `${BLYNK_CONFIG.BASE_URL}/get?token=${BLYNK_CONFIG.TOKEN}&${pin}`;
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
        const text = await response.text();
        return text.trim();
    } catch (error) {
        console.error(`Error fetching ${pin}:`, error);
        return null;
    }
}

/**
 * ฟังก์ชันส่งค่าไปอัปเดตที่ Virtual Pin
 * @param {string} pin เช่น "V0", "V1"
 * @param {string|number} value ค่าที่ต้องการส่ง
 * @returns {Promise<boolean>}
 */
async function blynkUpdate(pin, value) {
    const url = `${BLYNK_CONFIG.BASE_URL}/update?token=${BLYNK_CONFIG.TOKEN}&${pin}=${encodeURIComponent(value)}`;
    try {
        const response = await fetch(url);
        return response.ok;
    } catch (error) {
        console.error(`Error updating ${pin}:`, error);
        return false;
    }
}

/**
 * ตรวจสอบการเข้าสู่ระบบด้วย V6 (User) และ V7 (Password)
 */
async function verifyLogin(inputUser, inputPass) {
    const [realUser, realPass] = await Promise.all([
        blynkGet(BLYNK_CONFIG.PINS.USER),
        blynkGet(BLYNK_CONFIG.PINS.PASSWORD)
    ]);

    if (realUser === null || realPass === null) {
        return { success: false, message: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Blynk ได้" };
    }

    if (inputUser === realUser && inputPass === realPass) {
        return { success: true };
    } else {
        return { success: false, message: "Username หรือ Password ไม่ถูกต้อง!" };
    }
}

/**
 * ดึงข้อมูลสถานะทั้งหมดสำหรับหน้า Dashboard
 */
async function fetchDashboardData() {
    const [led1, led2, temp1, humidity1] = await Promise.all([
        blynkGet(BLYNK_CONFIG.PINS.LED1),
        blynkGet(BLYNK_CONFIG.PINS.LED2),
        blynkGet(BLYNK_CONFIG.PINS.TEMP1),
        blynkGet(BLYNK_CONFIG.PINS.HUMIDITY1)
    ]);

    return {
        led1: led1 === "1" ? 1 : 0,
        led2: led2 === "1" ? 1 : 0,
        temp1: temp1 !== null ? temp1 : "--",
        humidity1: humidity1 !== null ? humidity1 : "--"
    };
}
