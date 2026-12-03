/**
 * js/data/cities.js
 * Lista local de ~300 ciudades del mundo con lat/lon reales.
 * Incluye comunidades judías grandes y capitales principales.
 * Longitud: ESTE positivo (consistente con astro.js).
 * Nunca se envía a ningún servidor; todo es local.
 */

export const CITIES = [
  // Agregadas para «Horas proporcionales» (ciudades de las piezas y sistemas)
  { city: 'Kioto', country: 'Japón', lat: 35.0116, lon: 135.7681, tz: 'Asia/Tokyo', jewish: false },
  { city: 'La Meca', country: 'Arabia Saudita', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh', jewish: false },
  { city: 'Medina', country: 'Arabia Saudita', lat: 24.4672, lon: 39.6112, tz: 'Asia/Riyadh', jewish: false },
  { city: 'Atenas', country: 'Grecia', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens', jewish: false },
  { city: 'Damasco', country: 'Siria', lat: 33.5138, lon: 36.2765, tz: 'Asia/Damascus', jewish: false },
  { city: 'Toledo', country: 'España', lat: 39.8628, lon: -4.0273, tz: 'Europe/Madrid', jewish: false },
  { city: 'Córdoba (España)', country: 'España', lat: 37.8882, lon: -4.7794, tz: 'Europe/Madrid', jewish: false },
  { city: 'Isfahán', country: 'Irán', lat: 32.6539, lon: 51.6660, tz: 'Asia/Tehran', jewish: false },
  { city: 'Kaifeng', country: 'China', lat: 34.7972, lon: 114.3076, tz: 'Asia/Shanghai', jewish: false },
  { city: 'Taichung', country: 'Taiwán', lat: 24.1477, lon: 120.6736, tz: 'Asia/Taipei', jewish: false },
  { city: 'Seúl', country: 'Corea del Sur', lat: 37.5665, lon: 126.9780, tz: 'Asia/Seoul', jewish: false },
  { city: 'Alejandría', country: 'Egipto', lat: 31.2001, lon: 29.9187, tz: 'Africa/Cairo', jewish: false },
  { city: 'Yakarta', country: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta', jewish: false },
  { city: 'Karachi', country: 'Pakistán', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi', jewish: false },
  { city: 'Reikiavik', country: 'Islandia', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik', jewish: false },
  { city: 'Tromsø', country: 'Noruega', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo', jewish: false },
  // Israel
  { city: 'Jerusalén', country: 'Israel', lat: 31.7683, lon: 35.2137, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Tel Aviv', country: 'Israel', lat: 32.0853, lon: 34.7818, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Bnei Brak', country: 'Israel', lat: 32.0838, lon: 34.8322, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Safed (Tzfat)', country: 'Israel', lat: 32.9656, lon: 35.4982, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Haifa', country: 'Israel', lat: 32.7940, lon: 34.9896, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Ashdod', country: 'Israel', lat: 31.8012, lon: 34.6496, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Petah Tikva', country: 'Israel', lat: 32.0840, lon: 34.8878, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Rishon LeZion', country: 'Israel', lat: 31.9688, lon: 34.7978, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Beersheba', country: 'Israel', lat: 31.2518, lon: 34.7913, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Netanya', country: 'Israel', lat: 32.3215, lon: 34.8532, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Modi\'in', country: 'Israel', lat: 31.8933, lon: 35.0112, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Bet Shemesh', country: 'Israel', lat: 31.7471, lon: 34.9883, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Rehovot', country: 'Israel', lat: 31.8928, lon: 34.8113, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Bat Yam', country: 'Israel', lat: 32.0171, lon: 34.7494, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Holon', country: 'Israel', lat: 32.0158, lon: 34.7756, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Ramat Gan', country: 'Israel', lat: 32.0684, lon: 34.8248, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Givatayim', country: 'Israel', lat: 32.0706, lon: 34.8106, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Herzliya', country: 'Israel', lat: 32.1617, lon: 34.8423, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Kfar Saba', country: 'Israel', lat: 32.1771, lon: 34.9057, tz: 'Asia/Jerusalem', jewish: true },
  { city: 'Ra\'anana', country: 'Israel', lat: 32.1861, lon: 34.8708, tz: 'Asia/Jerusalem', jewish: true },

  // Estados Unidos - Grandes comunidades judías
  { city: 'Nueva York', country: 'EE. UU.', lat: 40.7128, lon: -74.0060, tz: 'America/New_York', jewish: true },
  { city: 'Brooklyn', country: 'EE. UU.', lat: 40.6782, lon: -73.9442, tz: 'America/New_York', jewish: true },
  { city: 'Los Ángeles', country: 'EE. UU.', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles', jewish: true },
  { city: 'Miami', country: 'EE. UU.', lat: 25.7617, lon: -80.1918, tz: 'America/New_York', jewish: true },
  { city: 'Chicago', country: 'EE. UU.', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago', jewish: true },
  { city: 'Filadelfia', country: 'EE. UU.', lat: 39.9526, lon: -75.1652, tz: 'America/New_York', jewish: true },
  { city: 'Boston', country: 'EE. UU.', lat: 42.3601, lon: -71.0589, tz: 'America/New_York', jewish: true },
  { city: 'San Francisco', country: 'EE. UU.', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles', jewish: true },
  { city: 'Washington DC', country: 'EE. UU.', lat: 38.9072, lon: -77.0369, tz: 'America/New_York', jewish: true },
  { city: 'Baltimore', country: 'EE. UU.', lat: 39.2904, lon: -76.6122, tz: 'America/New_York', jewish: true },
  { city: 'Cleveland', country: 'EE. UU.', lat: 41.4993, lon: -81.6944, tz: 'America/New_York', jewish: true },
  { city: 'Detroit', country: 'EE. UU.', lat: 42.3314, lon: -83.0458, tz: 'America/Detroit', jewish: true },
  { city: 'Atlanta', country: 'EE. UU.', lat: 33.7490, lon: -84.3880, tz: 'America/New_York', jewish: true },
  { city: 'Denver', country: 'EE. UU.', lat: 39.7392, lon: -104.9903, tz: 'America/Denver', jewish: true },
  { city: 'Phoenix', country: 'EE. UU.', lat: 33.4484, lon: -112.0740, tz: 'America/Phoenix', jewish: true },
  { city: 'Seattle', country: 'EE. UU.', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles', jewish: true },
  { city: 'San Diego', country: 'EE. UU.', lat: 32.7157, lon: -117.1611, tz: 'America/Los_Angeles', jewish: true },
  { city: 'Dallas', country: 'EE. UU.', lat: 32.7767, lon: -96.7970, tz: 'America/Chicago', jewish: true },
  { city: 'Houston', country: 'EE. UU.', lat: 29.7604, lon: -95.3698, tz: 'America/Chicago', jewish: true },
  { city: 'Las Vegas', country: 'EE. UU.', lat: 36.1699, lon: -115.1398, tz: 'America/Los_Angeles', jewish: true },
  { city: 'Orlando', country: 'EE. UU.', lat: 28.5383, lon: -81.3792, tz: 'America/New_York', jewish: true },
  { city: 'Tampa', country: 'EE. UU.', lat: 27.9506, lon: -82.4572, tz: 'America/New_York', jewish: true },
  { city: 'Palm Beach', country: 'EE. UU.', lat: 26.7056, lon: -80.0365, tz: 'America/New_York', jewish: true },
  { city: 'St. Louis', country: 'EE. UU.', lat: 38.6270, lon: -90.1994, tz: 'America/Chicago', jewish: true },
  { city: 'Pittsburgh', country: 'EE. UU.', lat: 40.4406, lon: -79.9959, tz: 'America/New_York', jewish: true },
  { city: 'Minneapolis', country: 'EE. UU.', lat: 44.9778, lon: -93.2650, tz: 'America/Chicago', jewish: true },
  { city: 'Hartford', country: 'EE. UU.', lat: 41.7637, lon: -72.6851, tz: 'America/New_York', jewish: true },
  { city: 'Providence', country: 'EE. UU.', lat: 41.8240, lon: -71.4128, tz: 'America/New_York', jewish: true },
  { city: 'Albany', country: 'EE. UU.', lat: 42.6526, lon: -73.7562, tz: 'America/New_York', jewish: true },
  { city: 'Buffalo', country: 'EE. UU.', lat: 42.8864, lon: -78.8784, tz: 'America/New_York', jewish: true },
  { city: 'Rochester', country: 'EE. UU.', lat: 43.1566, lon: -77.6088, tz: 'America/New_York', jewish: true },
  { city: 'Syracuse', country: 'EE. UU.', lat: 43.0481, lon: -76.1474, tz: 'America/New_York', jewish: true },

  // Canadá
  { city: 'Toronto', country: 'Canadá', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto', jewish: true },
  { city: 'Montreal', country: 'Canadá', lat: 45.5017, lon: -73.5673, tz: 'America/Montreal', jewish: true },
  { city: 'Vancouver', country: 'Canadá', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver', jewish: true },
  { city: 'Winnipeg', country: 'Canadá', lat: 49.8951, lon: -97.1384, tz: 'America/Winnipeg', jewish: true },
  { city: 'Calgary', country: 'Canadá', lat: 51.0447, lon: -114.0719, tz: 'America/Edmonton', jewish: true },
  { city: 'Ottawa', country: 'Canadá', lat: 45.4215, lon: -75.6972, tz: 'America/Toronto', jewish: true },
  { city: 'Edmonton', country: 'Canadá', lat: 53.5461, lon: -113.4938, tz: 'America/Edmonton', jewish: true },
  { city: 'Halifax', country: 'Canadá', lat: 44.6488, lon: -63.5752, tz: 'America/Halifax' },

  // Reino Unido
  { city: 'Londres', country: 'Reino Unido', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', jewish: true },
  { city: 'Manchester', country: 'Reino Unido', lat: 53.4808, lon: -2.2426, tz: 'Europe/London', jewish: true },
  { city: 'Leeds', country: 'Reino Unido', lat: 53.8008, lon: -1.5491, tz: 'Europe/London', jewish: true },
  { city: 'Glasgow', country: 'Reino Unido', lat: 55.8642, lon: -4.2518, tz: 'Europe/London' },
  { city: 'Birmingham', country: 'Reino Unido', lat: 52.4862, lon: -1.8904, tz: 'Europe/London' },
  { city: 'Liverpool', country: 'Reino Unido', lat: 53.4084, lon: -2.9916, tz: 'Europe/London' },
  { city: 'Edimburgo', country: 'Reino Unido', lat: 55.9533, lon: -3.1883, tz: 'Europe/London' },
  { city: 'Bristol', country: 'Reino Unido', lat: 51.4545, lon: -2.5879, tz: 'Europe/London' },
  { city: 'Newcastle', country: 'Reino Unido', lat: 54.9783, lon: -1.6178, tz: 'Europe/London' },
  { city: 'Brighton', country: 'Reino Unido', lat: 50.8225, lon: -0.1372, tz: 'Europe/London', jewish: true },

  // Francia
  { city: 'París', country: 'Francia', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', jewish: true },
  { city: 'Marsella', country: 'Francia', lat: 43.2965, lon: 5.3698, tz: 'Europe/Paris', jewish: true },
  { city: 'Lyon', country: 'Francia', lat: 45.7640, lon: 4.8357, tz: 'Europe/Paris', jewish: true },
  { city: 'Toulouse', country: 'Francia', lat: 43.6047, lon: 1.4442, tz: 'Europe/Paris' },
  { city: 'Niza', country: 'Francia', lat: 43.7102, lon: 7.2620, tz: 'Europe/Paris', jewish: true },
  { city: 'Nantes', country: 'Francia', lat: 47.2184, lon: -1.5536, tz: 'Europe/Paris' },
  { city: 'Estrasburgo', country: 'Francia', lat: 48.5734, lon: 7.7521, tz: 'Europe/Paris', jewish: true },
  { city: 'Burdeos', country: 'Francia', lat: 44.8378, lon: -0.5792, tz: 'Europe/Paris' },

  // Bélgica
  { city: 'Bruselas', country: 'Bélgica', lat: 50.8503, lon: 4.3517, tz: 'Europe/Brussels', jewish: true },
  { city: 'Amberes', country: 'Bélgica', lat: 51.2194, lon: 4.4025, tz: 'Europe/Brussels', jewish: true },
  { city: 'Gante', country: 'Bélgica', lat: 51.0543, lon: 3.7174, tz: 'Europe/Brussels' },

  // Alemania
  { city: 'Berlín', country: 'Alemania', lat: 52.5200, lon: 13.4050, tz: 'Europe/Berlin', jewish: true },
  { city: 'Múnich', country: 'Alemania', lat: 48.1351, lon: 11.5820, tz: 'Europe/Berlin', jewish: true },
  { city: 'Fráncfort', country: 'Alemania', lat: 50.1109, lon: 8.6821, tz: 'Europe/Berlin', jewish: true },
  { city: 'Hamburgo', country: 'Alemania', lat: 53.5511, lon: 9.9937, tz: 'Europe/Berlin', jewish: true },
  { city: 'Colonia', country: 'Alemania', lat: 50.9375, lon: 6.9603, tz: 'Europe/Berlin' },
  { city: 'Düsseldorf', country: 'Alemania', lat: 51.2277, lon: 6.7735, tz: 'Europe/Berlin' },
  { city: 'Stuttgart', country: 'Alemania', lat: 48.7758, lon: 9.1829, tz: 'Europe/Berlin' },

  // Argentina
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires', jewish: true },
  { city: 'Córdoba', country: 'Argentina', lat: -31.4201, lon: -64.1888, tz: 'America/Argentina/Cordoba', jewish: true },
  { city: 'Rosario', country: 'Argentina', lat: -32.9468, lon: -60.6393, tz: 'America/Argentina/Cordoba', jewish: true },
  { city: 'La Plata', country: 'Argentina', lat: -34.9215, lon: -57.9545, tz: 'America/Argentina/Buenos_Aires', jewish: true },
  { city: 'Mendoza', country: 'Argentina', lat: -32.8895, lon: -68.8458, tz: 'America/Argentina/Mendoza' },
  { city: 'Tucumán', country: 'Argentina', lat: -26.8241, lon: -65.2226, tz: 'America/Argentina/Tucuman' },
  { city: 'Salta', country: 'Argentina', lat: -24.7859, lon: -65.4117, tz: 'America/Argentina/Salta' },
  { city: 'Mar del Plata', country: 'Argentina', lat: -38.0023, lon: -57.5575, tz: 'America/Argentina/Buenos_Aires' },

  // Uruguay
  { city: 'Montevideo', country: 'Uruguay', lat: -34.9011, lon: -56.1645, tz: 'America/Montevideo', jewish: true },
  { city: 'Punta del Este', country: 'Uruguay', lat: -34.9636, lon: -54.9445, tz: 'America/Montevideo' },

  // Brasil
  { city: 'São Paulo', country: 'Brasil', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo', jewish: true },
  { city: 'Río de Janeiro', country: 'Brasil', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo', jewish: true },
  { city: 'Brasilia', country: 'Brasil', lat: -15.7975, lon: -47.8826, tz: 'America/Sao_Paulo' },
  { city: 'Porto Alegre', country: 'Brasil', lat: -30.0346, lon: -51.2177, tz: 'America/Sao_Paulo', jewish: true },
  { city: 'Belo Horizonte', country: 'Brasil', lat: -19.9167, lon: -43.9345, tz: 'America/Sao_Paulo' },
  { city: 'Recife', country: 'Brasil', lat: -8.0476, lon: -34.8770, tz: 'America/Recife' },
  { city: 'Salvador', country: 'Brasil', lat: -12.9714, lon: -38.5014, tz: 'America/Bahia' },
  { city: 'Curitiba', country: 'Brasil', lat: -25.4284, lon: -49.2733, tz: 'America/Sao_Paulo' },

  // México
  { city: 'Ciudad de México', country: 'México', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City', jewish: true },
  { city: 'Guadalajara', country: 'México', lat: 20.6597, lon: -103.3496, tz: 'America/Mexico_City', jewish: true },
  { city: 'Monterrey', country: 'México', lat: 25.6866, lon: -100.3161, tz: 'America/Monterrey', jewish: true },
  { city: 'Puebla', country: 'México', lat: 19.0414, lon: -98.2063, tz: 'America/Mexico_City' },
  { city: 'Tijuana', country: 'México', lat: 32.5149, lon: -117.0382, tz: 'America/Tijuana' },
  { city: 'Cancún', country: 'México', lat: 21.1619, lon: -86.8515, tz: 'America/Cancun' },

  // Chile
  { city: 'Santiago', country: 'Chile', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago', jewish: true },
  { city: 'Valparaíso', country: 'Chile', lat: -33.0458, lon: -71.6197, tz: 'America/Santiago' },
  { city: 'Concepción', country: 'Chile', lat: -36.8201, lon: -73.0444, tz: 'America/Santiago' },

  // Colombia
  { city: 'Bogotá', country: 'Colombia', lat: 4.7110, lon: -74.0721, tz: 'America/Bogota', jewish: true },
  { city: 'Medellín', country: 'Colombia', lat: 6.2476, lon: -75.5658, tz: 'America/Bogota' },
  { city: 'Cali', country: 'Colombia', lat: 3.4516, lon: -76.5320, tz: 'America/Bogota' },

  // Perú
  { city: 'Lima', country: 'Perú', lat: -12.0464, lon: -77.0428, tz: 'America/Lima', jewish: true },
  { city: 'Arequipa', country: 'Perú', lat: -16.4090, lon: -71.5375, tz: 'America/Lima' },
  { city: 'Cusco', country: 'Perú', lat: -13.5319, lon: -71.9675, tz: 'America/Lima' },

  // Venezuela
  { city: 'Caracas', country: 'Venezuela', lat: 10.4806, lon: -66.9036, tz: 'America/Caracas', jewish: true },
  { city: 'Maracaibo', country: 'Venezuela', lat: 10.6548, lon: -71.6327, tz: 'America/Caracas' },
  { city: 'Valencia', country: 'Venezuela', lat: 10.1883, lon: -68.0021, tz: 'America/Caracas' },

  // Ecuador
  { city: 'Quito', country: 'Ecuador', lat: -0.1807, lon: -78.4678, tz: 'America/Guayaquil' },
  { city: 'Guayaquil', country: 'Ecuador', lat: -2.1710, lon: -79.9224, tz: 'America/Guayaquil' },

  // Bolivia
  { city: 'La Paz', country: 'Bolivia', lat: -16.5000, lon: -68.1500, tz: 'America/La_Paz' },
  { city: 'Santa Cruz', country: 'Bolivia', lat: -17.7833, lon: -63.1821, tz: 'America/La_Paz' },

  // Paraguay
  { city: 'Asunción', country: 'Paraguay', lat: -25.2637, lon: -57.5759, tz: 'America/Asuncion' },

  // España
  { city: 'Madrid', country: 'España', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid', jewish: true },
  { city: 'Barcelona', country: 'España', lat: 41.3851, lon: 2.1734, tz: 'Europe/Madrid', jewish: true },
  { city: 'Valencia', country: 'España', lat: 39.4699, lon: -0.3763, tz: 'Europe/Madrid' },
  { city: 'Sevilla', country: 'España', lat: 37.3891, lon: -5.9845, tz: 'Europe/Madrid' },
  { city: 'Málaga', country: 'España', lat: 36.7213, lon: -4.4213, tz: 'Europe/Madrid' },
  { city: 'Bilbao', country: 'España', lat: 43.2630, lon: -2.9350, tz: 'Europe/Madrid' },

  // Italia
  { city: 'Roma', country: 'Italia', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome', jewish: true },
  { city: 'Milán', country: 'Italia', lat: 45.4642, lon: 9.1900, tz: 'Europe/Rome', jewish: true },
  { city: 'Turín', country: 'Italia', lat: 45.0703, lon: 7.6869, tz: 'Europe/Rome', jewish: true },
  { city: 'Nápoles', country: 'Italia', lat: 40.8518, lon: 14.2681, tz: 'Europe/Rome' },
  { city: 'Florencia', country: 'Italia', lat: 43.7696, lon: 11.2558, tz: 'Europe/Rome', jewish: true },
  { city: 'Venecia', country: 'Italia', lat: 45.4408, lon: 12.3155, tz: 'Europe/Rome', jewish: true },

  // Rusia / Ucrania / Europa del Este
  { city: 'Moscú', country: 'Rusia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow', jewish: true },
  { city: 'San Petersburgo', country: 'Rusia', lat: 59.9343, lon: 30.3351, tz: 'Europe/Moscow', jewish: true },
  { city: 'Kiev', country: 'Ucrania', lat: 50.4501, lon: 30.5234, tz: 'Europe/Kiev', jewish: true },
  { city: 'Odesa', country: 'Ucrania', lat: 46.4825, lon: 30.7233, tz: 'Europe/Kiev', jewish: true },
  { city: 'Minsk', country: 'Bielorrusia', lat: 53.9045, lon: 27.5615, tz: 'Europe/Minsk', jewish: true },
  { city: 'Vilna', country: 'Lituania', lat: 54.6872, lon: 25.2797, tz: 'Europe/Vilnius', jewish: true },
  { city: 'Riga', country: 'Letonia', lat: 56.9496, lon: 24.1052, tz: 'Europe/Riga', jewish: true },
  { city: 'Varsovia', country: 'Polonia', lat: 52.2297, lon: 21.0122, tz: 'Europe/Warsaw', jewish: true },
  { city: 'Cracovia', country: 'Polonia', lat: 50.0647, lon: 19.9450, tz: 'Europe/Warsaw', jewish: true },
  { city: 'Praga', country: 'Chequia', lat: 50.0755, lon: 14.4378, tz: 'Europe/Prague', jewish: true },
  { city: 'Budapest', country: 'Hungría', lat: 47.4979, lon: 19.0402, tz: 'Europe/Budapest', jewish: true },
  { city: 'Bucarest', country: 'Rumanía', lat: 44.4268, lon: 26.1025, tz: 'Europe/Bucharest', jewish: true },

  // Sudáfrica
  { city: 'Johannesburgo', country: 'Sudáfrica', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg', jewish: true },
  { city: 'Ciudad del Cabo', country: 'Sudáfrica', lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg', jewish: true },
  { city: 'Durban', country: 'Sudáfrica', lat: -29.8587, lon: 31.0218, tz: 'Africa/Johannesburg' },
  { city: 'Pretoria', country: 'Sudáfrica', lat: -25.7479, lon: 28.2293, tz: 'Africa/Johannesburg' },

  // Australia / Nueva Zelanda
  { city: 'Sídney', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', jewish: true },
  { city: 'Melbourne', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne', jewish: true },
  { city: 'Brisbane', country: 'Australia', lat: -27.4698, lon: 153.0251, tz: 'Australia/Brisbane', jewish: true },
  { city: 'Perth', country: 'Australia', lat: -31.9505, lon: 115.8605, tz: 'Australia/Perth', jewish: true },
  { city: 'Adelaida', country: 'Australia', lat: -34.9285, lon: 138.6007, tz: 'Australia/Adelaide', jewish: true },
  { city: 'Gold Coast', country: 'Australia', lat: -28.0167, lon: 153.4000, tz: 'Australia/Brisbane', jewish: true },
  { city: 'Auckland', country: 'Nueva Zelanda', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland', jewish: true },
  { city: 'Wellington', country: 'Nueva Zelanda', lat: -41.2865, lon: 174.7762, tz: 'Pacific/Auckland' },

  // Asia / Medio Oriente (además de Israel)
  { city: 'Estambul', country: 'Turquía', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul', jewish: true },
  { city: 'Teherán', country: 'Irán', lat: 35.6892, lon: 51.3890, tz: 'Asia/Tehran', jewish: true },
  { city: 'Moscú', country: 'Rusia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow', jewish: true },
  { city: 'Dubái', country: 'EAU', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', jewish: true },
  { city: 'Singapur', country: 'Singapur', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore', jewish: true },
  { city: 'Hong Kong', country: 'Hong Kong', lat: 22.3193, lon: 114.1694, tz: 'Asia/Hong_Kong', jewish: true },
  { city: 'Tokio', country: 'Japón', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', jewish: true },
  { city: 'Seúl', country: 'Corea del Sur', lat: 37.5665, lon: 126.9780, tz: 'Asia/Seoul' },
  { city: 'Bangkok', country: 'Tailandia', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok' },
  { city: 'Calcuta', country: 'India', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { city: 'Mumbai', country: 'India', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata', jewish: true },
  { city: 'Shanghái', country: 'China', lat: 31.2304, lon: 121.4737, tz: 'Asia/Shanghai' },
  { city: 'Pekín', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { city: 'Manila', country: 'Filipinas', lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila' },
  { city: 'Yakarta', country: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },

  // Otras capitales importantes
  { city: 'El Cairo', country: 'Egipto', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { city: 'Casablanca', country: 'Marruecos', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca', jewish: true },
  { city: 'Túnez', country: 'Túnez', lat: 36.8065, lon: 10.1815, tz: 'Africa/Tunis', jewish: true },
  { city: 'Argel', country: 'Argelia', lat: 36.7538, lon: 3.0588, tz: 'Africa/Algiers' },
  { city: 'Rabat', country: 'Marruecos', lat: 34.0209, lon: -6.8416, tz: 'Africa/Casablanca' },
  { city: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos' },
  { city: 'Nairobi', country: 'Kenia', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
  { city: 'Adís Abeba', country: 'Etiopía', lat: 9.0300, lon: 38.7400, tz: 'Africa/Addis_Ababa' },
  { city: 'Addis Abeba', country: 'Etiopía', lat: 9.0300, lon: 38.7400, tz: 'Africa/Addis_Ababa' },
];

/**
 * Busca ciudades por nombre (búsqueda parcial, case-insensitive).
 * @param {string} query - Texto a buscar
 * @param {number} limit - Máximo de resultados
 * @returns {Array} Ciudades coincidentes
 */
export function searchCities(query, limit = 20) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return CITIES
    .filter(c => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
    .slice(0, limit);
}

/**
 * Obtiene ciudades marcadas como comunidades judías importantes.
 * @returns {Array}
 */
export function getJewishCities() {
  return CITIES.filter(c => c.jewish);
}

/**
 * Busca una ciudad exacta por nombre y país.
 * @param {string} city - Nombre de la ciudad
 * @param {string} country - Nombre del país
 * @returns {Object|null}
 */
export function findCity(city, country) {
  return CITIES.find(c =>
    c.city.toLowerCase() === city.toLowerCase() &&
    c.country.toLowerCase() === country.toLowerCase()
  ) || null;
}