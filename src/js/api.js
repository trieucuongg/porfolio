// src/js/api.js

const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyxYhyZ4IYEY_L7G2CV66lHVyDKb4RhHx-BnuQonKX3fSHKMYOs1Cfr4V0-TZX84w2H/exec';

/**
 * Hàm lấy dữ liệu từ Backend (GET) có Caching
 * @param {string} action - Tên action (vd: 'get_projects')
 * @param {number} cacheMinutes - Thời gian cache tính bằng phút
 */
export async function fetchData(action, cacheMinutes = 5) {
  const cacheKey = `gas_data_${action}`;
  const cached = sessionStorage.getItem(cacheKey);

  if (cached) {
    const parsed = JSON.parse(cached);
    const now = new Date().getTime();
    if (now - parsed.timestamp < cacheMinutes * 60 * 1000) {
      console.log(`[Cache Hit] Action: ${action}`);
      return parsed.data;
    }
  }

  try {
    console.log(`[Fetch Data] Action: ${action}`);
    const response = await fetch(`${GAS_WEB_APP_URL}?action=${action}`);
    if (!response.ok) throw new Error('Network response was not ok');
    
    const json = await response.json();
    if (json.success) {
      sessionStorage.setItem(cacheKey, JSON.stringify({
        timestamp: new Date().getTime(),
        data: json.data
      }));
      return json.data;
    } else {
      throw new Error(json.error || 'API Error');
    }
  } catch (error) {
    console.error(`Fetch error for action ${action}:`, error);
    return null;
  }
}

/**
 * Hàm gửi dữ liệu lên Backend (POST) từ trang Admin
 * Sử dụng text/plain để tránh kiểm tra Preflight CORS
 */
export async function postData(payload) {
  try {
    const response = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain', // RẤT QUAN TRỌNG: Tránh CORS Preflight
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error('Network response was not ok');
    const json = await response.json();
    
    // Nếu cập nhật thành công, xóa cache liên quan (hoặc toàn bộ)
    if (json.success) {
      sessionStorage.clear(); // Xóa cache mạnh tay để lần sau fetch lại data mới
    }
    
    return json;
  } catch (error) {
    console.error('Post error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Format Google Drive URLs
 * Tự động chuyển link chia sẻ Drive thành link ảnh thumbnail
 */
export function driveImageUrl(url) {
  if (!url) return '';
  // Nếu là link view thông thường của drive
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w800`;
  }
  // Hoặc nếu người dùng gửi nguyên ID
  if (url.length > 20 && !url.includes('/')) {
     return `https://drive.google.com/thumbnail?id=${url}&sz=w800`;
  }
  return url; // Nếu là link ảnh ngoài thì giữ nguyên
}
