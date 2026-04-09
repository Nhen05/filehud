// ===============================================
// admin.js - ĐÃ SỬA LỖI CDN SUPABASE
// ===============================================

const SUPABASE_URL = "https://qhkgrvjuwragsauhfhah.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_b8jcozd03jnyCZda_f9lDg_uHnMFxiF";

let supabaseClient = null;
let currentEditId = null;

// ==================== KHỞI TẠO SUPABASE (SỬA Ở ĐÂY) ====================
function initSupabase() {
    // Kiểm tra global object từ CDN
    if (typeof supabase === 'undefined' || !supabase) {
        console.error("❌ Supabase JS chưa load! Kiểm tra script CDN có trước admin.js không.");
        Swal.fire({
            icon: 'error',
            title: 'Lỗi Supabase',
            text: 'Không thể tải thư viện Supabase. Vui lòng refresh trang.',
            confirmButtonColor: '#10b981'
        });
        return false;
    }

    if (!supabaseClient) {
        // Cách đúng với CDN @supabase/supabase-js@2
        const { createClient } = supabase;
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('✅ Supabase client đã khởi tạo thành công.');
    }
    return true;
}

// ==================== LOAD DANH SÁCH FILES ====================
async function loadFiles() {
    if (!supabaseClient) {
        console.error("Supabase chưa khởi tạo");
        return;
    }

    try {
        const { data, error } = await supabaseClient
            .from('files')
            .select('id, name, slug, description, category, size, downloads, download_url')
            .order('id', { ascending: false });

        if (error) throw error;

        const tbody = document.getElementById('filesTableBody');
        tbody.innerHTML = '';

        if (!data || data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-5 text-muted">
                        <i class="bi bi-inbox display-4 d-block mb-3"></i>
                        Chưa có file nào trong bảng "files"
                    </td>
                </tr>`;
            return;
        }

        data.forEach(file => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="fw-semibold text-muted">${file.id}</td>
                <td class="fw-semibold">${file.name}</td>
                <td>${file.category || '<span class="text-muted">-</span>'}</td>
                <td>${file.size || '<span class="text-muted">-</span>'}</td>
                <td class="text-center">
                    <span class="badge bg-success">${file.downloads || 0}</span>
                </td>
                <td class="text-center">
                    <button onclick="editFile('${file.id}')" class="btn btn-warning btn-sm me-2">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button onclick="deleteFile('${file.id}')" class="btn btn-danger btn-sm">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error('Lỗi load files:', err);
        Swal.fire({
            icon: 'error',
            title: 'Lỗi tải dữ liệu',
            text: err.message || 'Không thể kết nối với Supabase',
            confirmButtonColor: '#10b981'
        });
    }
}

// ==================== CHỈNH SỬA FILE ====================
async function editFile(id) {
    currentEditId = id;
    document.getElementById('modalTitle').innerHTML = '✏️ Chỉnh sửa file';

    try {
        const { data: file, error } = await supabaseClient
            .from('files')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        document.getElementById('nameInput').value = file.name || '';
        document.getElementById('slugInput').value = file.slug || '';
        document.getElementById('descriptionInput').value = file.description || '';
        document.getElementById('categoryInput').value = file.category || '';
        document.getElementById('sizeInput').value = file.size || '';
        document.getElementById('downloadUrlInput').value = file.download_url || '';

        const modal = new bootstrap.Modal(document.getElementById('fileModal'));
        modal.show();
    } catch (err) {
        Swal.fire('Lỗi', err.message, 'error');
    }
}

// ==================== LƯU FILE (THÊM / SỬA) ====================
async function saveFile() {
    const formData = {
        name: document.getElementById('nameInput').value.trim(),
        slug: document.getElementById('slugInput').value.trim(),
        description: document.getElementById('descriptionInput').value.trim(),
        category: document.getElementById('categoryInput').value.trim(),
        size: document.getElementById('sizeInput').value.trim(),
        download_url: document.getElementById('downloadUrlInput').value.trim()
    };

    if (!formData.name || !formData.slug || !formData.download_url) {
        Swal.fire({
            icon: 'warning',
            title: 'Thiếu thông tin',
            text: 'Vui lòng điền đầy đủ các trường bắt buộc (*)',
            confirmButtonColor: '#10b981'
        });
        return;
    }

    try {
        let error;

        if (!currentEditId) {
            // Thêm mới
            formData.downloads = 0;
            const { error: insertError } = await supabaseClient.from('files').insert([formData]);
            error = insertError;
        } else {
            // Cập nhật
            const { error: updateError } = await supabaseClient
                .from('files')
                .update(formData)
                .eq('id', currentEditId);
            error = updateError;
        }

        if (error) throw error;

        Swal.fire({
            icon: 'success',
            title: currentEditId ? 'Cập nhật thành công' : 'Thêm file thành công',
            showConfirmButton: false,
            timer: 1500
        });

        document.getElementById('fileForm').reset();
        currentEditId = null;
        document.getElementById('modalTitle').innerHTML = 'Thêm file mới';

        const modalInstance = bootstrap.Modal.getInstance(document.getElementById('fileModal'));
        if (modalInstance) modalInstance.hide();

        loadFiles();

    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Lỗi',
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
}

// ==================== XÓA FILE ====================
async function deleteFile(id) {
    const result = await Swal.fire({
        title: 'Xóa file này?',
        text: "Hành động này không thể hoàn tác!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#10b981',
        confirmButtonText: 'Xóa ngay',
        cancelButtonText: 'Hủy'
    });

    if (result.isConfirmed) {
        try {
            const { error } = await supabaseClient
                .from('files')
                .delete()
                .eq('id', id);

            if (error) throw error;

            Swal.fire('Đã xóa!', 'File đã được xóa thành công.', 'success');
            loadFiles();
        } catch (err) {
            Swal.fire('Lỗi', err.message, 'error');
        }
    }
}

// ==================== ĐĂNG XUẤT ====================
function logout() {
    localStorage.removeItem('loggedIn');
    window.location.href = 'login.html';
}

// ==================== KHỞI ĐỘNG ====================
document.addEventListener('DOMContentLoaded', function () {
    if (localStorage.getItem('loggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // Khởi tạo Supabase
    if (!initSupabase()) {
        return;
    }

    // Tải dữ liệu
    loadFiles();

    console.log('%c✅ Admin Panel đã sẵn sàng với Supabase!', 'color:#10b981; font-size:14px; font-weight:bold');
});