// ================================================
// data.js - SỬA LỖI CDN + Gọi API Supabase
// ================================================

const SUPABASE_URL = 'https://qhkgrvjuwragsauhfhah.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_b8jcozd03jnyCZda_f9lDg_uHnMFxiF';

let FILES_DATA = [];
let CATEGORIES = {
  tools: { label: "Tools", icon: "⚙️", desc: "Công cụ và tiện ích hữu ích" },
  templates: { label: "Templates", icon: "📄", desc: "Mẫu tài liệu chuyên nghiệp" },
  documents: { label: "Documents", icon: "📋", desc: "Tài liệu, biểu mẫu pháp lý" },
  software: { label: "Software", icon: "💾", desc: "Phần mềm miễn phí" }
};

let supabaseInstance = null;

function initSupabase() {
  if (typeof supabase === 'undefined' || !supabase) {   // ← Sửa ở đây
    console.error("❌ Supabase JS chưa được load! Kiểm tra script CDN có trước data.js không.");
    return null;
  }

  if (!supabaseInstance) {
    const { createClient } = supabase;                    // ← Sửa quan trọng nhất
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('✅ Supabase client đã khởi tạo thành công.');
  }
  return supabaseInstance;
}

// Hàm chính: Gọi API và set dữ liệu
async function getFilesData() {
  const supabaseClient = initSupabase();
  if (!supabaseClient) return [];

  console.log("Đang lấy dữ liệu từ bảng 'files'...");

  const { data, error } = await supabaseClient
    .from('files')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('❌ Lỗi Supabase:', error.message);
    console.warn('→ Kiểm tra: Bảng có tên là "files" không? RLS có cho phép public read không?');
    return FILES_DATA;
  }

  FILES_DATA = data || [];
  console.log(`✅ Thành công! Đã load ${FILES_DATA.length} files từ Supabase.`);
  return FILES_DATA;
}

// Export ra window
window.FILES_DATA = FILES_DATA;
window.CATEGORIES = CATEGORIES;
window.getFilesData = getFilesData;

console.log('📦 data.js đã load xong. Sẵn sàng gọi getFilesData()');