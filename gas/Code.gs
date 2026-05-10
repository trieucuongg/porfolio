const SPREADSHEET_ID = '1z6POVPORM7pXalCT_-Mjrbt6QKHC9iZAlXuIsE_gE-s'; // Cập nhật ID tại đây nếu cần

/**
 * Handle GET requests from Frontend (Public reading)
 */
function doGet(e) {
  try {
    const action = e.parameter.action;
    const sheetName = getSheetNameByAction(action);
    
    if (!sheetName) {
      return responseJSON({ error: 'Invalid action' });
    }

    const data = getSheetData(sheetName);
    return responseJSON({ success: true, data: data });
  } catch (error) {
    return responseJSON({ success: false, error: error.toString() });
  }
}

/**
 * Handle POST requests from Admin (Authentication & Writing)
 */
function doPost(e) {
  try {
    // Để tránh lỗi CORS, frontend gửi POST data dưới dạng string (text/plain)
    // Sau đó ta sẽ parse nó thành JSON
    const payload = JSON.parse(e.postData.contents);
    const { action, token, data } = payload;

    // Login Action
    if (action === 'login') {
      const { password } = payload;
      if (isValidPassword(password)) {
        // Tạo token đơn giản (Trong thực tế nên dùng JWT hoặc token mạnh hơn)
        const sessionToken = generateToken();
        return responseJSON({ success: true, token: sessionToken });
      }
      return responseJSON({ success: false, error: 'Sai mật khẩu' });
    }

    // Các action cập nhật cần kiểm tra Token
    if (!isValidToken(token)) {
      return responseJSON({ success: false, error: 'Unauthorized. Vui lòng đăng nhập lại.' });
    }

    const sheetName = getSheetNameByAction(action);
    if (!sheetName) {
      return responseJSON({ success: false, error: 'Invalid action' });
    }

    // Xử lý Thêm/Sửa/Xóa tùy logic cụ thể (đây là ví dụ cơ bản)
    if (action.startsWith('add_')) {
      addRow(sheetName, data);
    } else if (action.startsWith('update_')) {
      updateRow(sheetName, data.id, data);
    } else if (action.startsWith('delete_')) {
      deleteRow(sheetName, data.id);
    }

    return responseJSON({ success: true, message: 'Thao tác thành công' });
  } catch (error) {
    return responseJSON({ success: false, error: error.toString() });
  }
}

/**
 * Lấy dữ liệu từ Sheet
 */
function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
  if (!sheet) return [];
  
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return []; // Chỉ có Header hoặc rỗng

  const headers = rows[0];
  const data = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    // Thêm rowId giả để làm ID update/delete nếu sheet không có cột ID
    obj['_rowIndex'] = i + 1;
    data.push(obj);
  }
  return data;
}

/**
 * Ánh xạ action với tên Sheet
 */
function getSheetNameByAction(action) {
  const map = {
    'get_config': 'config',
    'get_projects': 'projects',
    'add_project': 'projects',
    'update_project': 'projects',
    'delete_project': 'projects',
    'get_blog': 'blog_posts',
    'get_podcast': 'podcast_episodes',
    'get_skills': 'skills',
    'get_testimonials': 'testimonials'
  };
  return map[action];
}

/**
 * Utils: Trả về JSON Response
 */
function responseJSON(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Utils: Kiểm tra mật khẩu (Ví dụ dùng password cố định hoặc lấy từ sheet Config)
 * Tạm thời hash md5 của chuỗi mật khẩu
 */
function isValidPassword(inputPassword) {
  // Demo hardcode: Mật khẩu là 'admin123'
  // Trong thực tế bạn có thể lấy hash từ Sheet config
  const CORRECT_PASSWORD_HASH = '0192023a7bbd73250516f069df18b500'; // MD5 của 'admin123'
  
  const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, inputPassword);
  let txtHash = '';
  for (i = 0; i < rawHash.length; i++) {
    let hashVal = rawHash[i];
    if (hashVal < 0) {
      hashVal += 256;
    }
    if (hashVal.toString(16).length == 1) {
      txtHash += '0';
    }
    txtHash += hashVal.toString(16);
  }
  
  return txtHash === CORRECT_PASSWORD_HASH;
}

function generateToken() {
  return Utilities.getUuid();
}

function isValidToken(token) {
  // Cần cơ chế lưu token (Ví dụ vào CacheService) để đối chiếu
  // Tạm thời trả về true để test frontend (bạn cần bổ sung logic cache Token ở đây)
  return token && token.length > 10;
}

// Các hàm addRow, updateRow, deleteRow sẽ viết cụ thể dựa trên cấu trúc cột của bạn.
function addRow(sheetName, dataObj) {}
function updateRow(sheetName, rowId, dataObj) {}
function deleteRow(sheetName, rowId) {}

/**
 * CHẠY HÀM NÀY MỘT LẦN DUY NHẤT TỪ EDITOR ĐỂ TẠO DATABASE
 */
function setupDatabase() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  const sheetsConfig = {
    'config': {
      headers: ['Key', 'Value'],
      data: [
        ['HeroName', 'Nguyễn Viết\nTriều Cường'],
        ['HeroRole', 'Production Coordinator tại Colgate-Palmolive Việt Nam'],
        ['HeroDesc', 'Điều phối sự chính xác trong sản xuất với hơn 4 năm kinh nghiệm trong giám sát sản xuất và cải tiến liên tục. Đảm bảo vận hành liền mạch và quy trình làm việc bài bản.'],
        ['HeroImageDriveID', '1sQMQShpE3LLN9xR6h2eEyUn7goxzSoHq'],
        ['StatusRole', 'Production Coordinator'],
        ['StatusCompany', 'Colgate-Palmolive'],
        ['StatusLocation', 'Việt Nam'],
        ['StatusSkills', 'Tối ưu hóa quy trình, Lean Six Sigma']
      ]
    },
    'projects': { headers: ['Title', 'Description', 'ImageDriveID', 'Link'] },
    'blog_posts': { headers: ['Title', 'Summary', 'DocID', 'Date'] },
    'podcast_episodes': { headers: ['Title', 'AudioDriveID', 'Description'] },
    'skills': { headers: ['Category', 'SkillName', 'Level'] },
    'testimonials': { headers: ['Name', 'Role', 'Content'] }
  };

  for (const [sheetName, config] of Object.entries(sheetsConfig)) {
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      // Set headers
      sheet.appendRow(config.headers);
      // Set bold for header
      sheet.getRange(1, 1, 1, config.headers.length).setFontWeight("bold");
      
      // Insert initial data if available
      if (config.data) {
        config.data.forEach(row => sheet.appendRow(row));
      }
    }
  }
}
