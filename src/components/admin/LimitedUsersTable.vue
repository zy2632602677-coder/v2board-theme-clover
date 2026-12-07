<template>
  <div class="limited-users-table">
    <div class="table-header">
      <div class="table-info">
        <h3 class="table-title">当前被限速用户</h3>
        <span class="table-count">共 {{ pagination.itemCount }} 人</span>
      </div>
      <div class="table-actions">
        <button class="btn btn-sm" @click="refreshData" :disabled="loading">
          <n-icon v-if="!loading"><RefreshIcon /></n-icon>
          <n-spin v-if="loading" size="small" />
          {{ loading ? '刷新中...' : '刷新' }}
        </button>
      </div>
    </div>

    <n-data-table
      :columns="columns"
      :data="data"
      :loading="loading"
      :pagination="pagination"
      :remote="true"
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
      size="small"
      striped
    />

    <!-- 用户操作弹窗 -->
    <n-modal v-model:show="showUserModal" preset="card" style="width: 500px;" :title="modalTitle">
      <template #default>
        <div v-if="selectedUser" class="user-modal-content">
          <div class="user-info-grid">
            <div class="info-item">
              <span class="info-label">用户邮箱</span>
              <span class="info-value">{{ selectedUser.email }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">当前状态</span>
              <span class="info-value status-badge">限速等级{{ selectedUser.auto_speedlimit_status }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">当前限速</span>
              <span class="info-value">{{ selectedUser.speed_limit || '不限速' }}Mbps</span>
            </div>
            <div class="info-item">
              <span class="info-label">原始限速</span>
              <span class="info-value">{{ selectedUser.original_speedlimit || '不限速' }}Mbps</span>
            </div>
            <div class="info-item">
              <span class="info-label">当日流量</span>
              <span class="info-value">{{ selectedUser.daily_percent }}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">总流量</span>
              <span class="info-value">{{ selectedUser.total_percent }}%</span>
            </div>
          </div>

          <div class="operation-notice">
            <div class="notice-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4"/>
                <path d="M12 8h.01"/>
              </svg>
            </div>
            <div class="notice-text">
              {{ modalAction === 'check' ? '将重新检查该用户的流量使用情况并更新限速状态' : '将恢复该用户的原始限速设置' }}
            </div>
          </div>

          <div class="modal-actions">
            <button class="modal-btn modal-btn-cancel" @click="showUserModal = false" :disabled="actionLoading">
              取消
            </button>
            <button
              class="modal-btn modal-btn-primary"
              @click="executeUserAction"
              :disabled="actionLoading"
            >
              <n-spin v-if="actionLoading" size="small" />
              <span v-else>{{ modalAction === 'check' ? '重新检查' : '恢复限速' }}</span>
            </button>
          </div>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, h, computed } from 'vue'
import { NDataTable } from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { RefreshOutline as RefreshIcon, CheckmarkCircleOutline as UserCheckIcon, CloseCircleOutline as UserXIcon } from '@vicons/ionicons5'
import { autoSpeedlimitApi } from '@/api/admin'

const emit = defineEmits(['close'])
const message = useMessage()

// 响应式数据
const data = ref([])
const loading = ref(false)
const actionLoading = ref(false)
const showUserModal = ref(false)
const selectedUser = ref(null)
const modalAction = ref('check') // 'check' | 'restore'

const pagination = reactive({
  page: 1,
  pageSize: 20,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100],
})

// 计算属性
const modalTitle = computed(() => {
  return modalAction.value === 'check' ? '重新检查用户' : '恢复用户限速'
})

// 格式化函数
const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 表格列定义
const columns = [
  {
    title: 'ID',
    key: 'id',
    width: 80,
    align: 'left',
    sorter: true,
  },
  {
    title: '用户邮箱',
    key: 'email',
    align: 'left',
    ellipsis: {
      tooltip: true
    },
  },
  {
    title: '限速等级',
    key: 'auto_speedlimit_status',
    width: 100,
    align: 'center',
    render: (row) => {
      const statusMap = {
        1: { type: 'warning', text: '等级1' },
        2: { type: 'warning', text: '等级2' },
        3: { type: 'error', text: '等级3' },
        4: { type: 'error', text: '等级4' },
        5: { type: 'error', text: '等级5' },
      }
      const status = statusMap[row.auto_speedlimit_status] || { type: 'default', text: '正常' }
      return h('n-tag', { type: status.type, size: 'small' }, status.text)
    }
  },
  {
    title: '当前限速',
    key: 'speed_limit',
    width: 100,
    align: 'center',
    render: (row) => {
      return row.speed_limit ? `${row.speed_limit}Mbps` : '不限速'
    }
  },
  {
    title: '原始限速',
    key: 'original_speedlimit',
    width: 100,
    align: 'center',
    render: (row) => {
      return row.original_speedlimit ? `${row.original_speedlimit}Mbps` : '不限速'
    }
  },
  {
    title: '当日流量',
    key: 'daily_percent',
    width: 100,
    align: 'center',
    render: (row) => {
      const percent = row.daily_percent || 0
      const type = percent >= 90 ? 'error' : percent >= 70 ? 'warning' : 'success'
      return h('n-tag', { type, size: 'small' }, `${percent}%`)
    }
  },
  {
    title: '总流量',
    key: 'total_percent',
    width: 100,
    align: 'center',
    render: (row) => {
      const percent = row.total_percent || 0
      const type = percent >= 90 ? 'error' : percent >= 70 ? 'warning' : 'success'
      return h('n-tag', { type, size: 'small' }, `${percent}%`)
    }
  },
  {
    title: '流量配额',
    key: 'transfer_enable',
    width: 120,
    align: 'center',
    render: (row) => formatBytes(row.transfer_enable)
  },
  {
    title: '已用流量',
    key: 'used_traffic',
    width: 120,
    align: 'center',
    render: (row) => formatBytes(row.u + row.d)
  },
  {
    title: '今日使用',
    key: 'today_used',
    width: 120,
    align: 'center',
    render: (row) => formatBytes(row.today_used)
  },
  {
    title: '操作',
    key: 'actions',
    width: 160,
    align: 'center',
    fixed: 'right',
    render: (row) => {
      return h('div', {
        class: 'action-buttons',
        style: {
          display: 'flex',
          gap: '6px',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'nowrap'
        }
      }, [
        h('button', {
          class: 'btn btn-xs table-btn',
          onClick: () => showUserAction(row, 'check')
        }, '检查'),
        h('button', {
          class: 'btn btn-xs table-btn',
          onClick: () => showUserAction(row, 'restore')
        }, '恢复')
      ])
    }
  }
]

// 方法
const loadData = async () => {
  try {
    loading.value = true
    const response = await autoSpeedlimitApi.getLimitedUsers({
      page: pagination.page,
      per_page: pagination.pageSize,
    })
    
    data.value = response.data
    pagination.itemCount = response.total
  } catch (error) {
    message.error('加载数据失败: ' + (error.response?.data?.message || error.message))
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  loadData()
}

const handlePageChange = (page) => {
  pagination.page = page
  loadData()
}

const handlePageSizeChange = (pageSize) => {
  pagination.pageSize = pageSize
  pagination.page = 1
  loadData()
}

const showUserAction = (user, action) => {
  selectedUser.value = user
  modalAction.value = action
  showUserModal.value = true
}

const executeUserAction = async () => {
  if (!selectedUser.value) return
  
  try {
    actionLoading.value = true
    
    if (modalAction.value === 'check') {
      const response = await autoSpeedlimitApi.checkUser({ user_id: selectedUser.value.id })
      message.success(response.message)
    } else {
      const response = await autoSpeedlimitApi.restoreUser({ user_id: selectedUser.value.id })
      message.success(response.message)
    }
    
    showUserModal.value = false
    await refreshData()
  } catch (error) {
    message.error('操作失败: ' + (error.response?.data?.message || error.message))
  } finally {
    actionLoading.value = false
  }
}

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.limited-users-table {
  height: 600px;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 12px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #f0f0f0;
}

.table-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.table-count {
  font-size: 14px;
  color: #666;
}

.table-actions {
  display: flex;
  gap: 12px;
}

/* 通用按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}

.btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 2px 4px rgba(240, 147, 251, 0.3);
}

.btn-secondary:hover:not(:disabled) {
  box-shadow: 0 4px 8px rgba(240, 147, 251, 0.4);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn-xs {
  padding: 3px 6px;
  font-size: 10px;
  min-width: 40px;
  height: 22px;
}

/* 表格操作按钮统一样式 */
.table-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  box-shadow: 0 1px 2px rgba(102, 126, 234, 0.3) !important;
  border-radius: 4px !important;
  padding: 3px 6px !important;
  font-size: 10px !important;
  min-width: 40px !important;
  height: 22px !important;
  color: white !important;
  border: none !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
}

.table-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%) !important;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.4) !important;
  transform: translateY(-1px) !important;
}

/* 操作按钮容器 */
.action-buttons {
  display: flex;
  gap: 6px;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
}

/* 弹出框样式 */
.user-modal-content {
  padding: 8px 0;
}

.user-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 24px;
  margin-bottom: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.info-value {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 600;
}

.status-badge {
  color: #f5576c;
}

.operation-notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 8px;
  margin-bottom: 24px;
}

.notice-icon {
  color: #667eea;
  margin-top: 2px;
}

.notice-text {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 弹出框按钮样式 */
.modal-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 100px;
  height: 40px;
  outline: none;
}

.modal-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.modal-btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}

.modal-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4);
}

.modal-btn-cancel {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  box-shadow: none;
}

.modal-btn-cancel:hover:not(:disabled) {
  background: #667eea;
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}



:deep(.n-data-table) {
  flex: 1;
  border-radius: 0;
}

:deep(.n-data-table-wrapper) {
  height: 100%;
}

:deep(.n-data-table-base-table) {
  height: 100%;
  table-layout: fixed;
}

:deep(.n-data-table-th) {
  background: #f8f9fa;
  font-weight: 600;
  text-align: center;
  vertical-align: middle;
  padding: 12px 8px;
}

:deep(.n-data-table-td) {
  border-bottom: 1px solid #f0f0f0;
  text-align: center;
  vertical-align: middle;
  padding: 12px 8px;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  background: #f8f9fa;
}

/* 特定列的对齐方式 */
:deep(.n-data-table-th):first-child,
:deep(.n-data-table-td):first-child {
  text-align: left;
  padding-left: 16px;
}

:deep(.n-data-table-th):nth-child(2),
:deep(.n-data-table-td):nth-child(2) {
  text-align: left;
  padding-left: 16px;
}

/* 操作列居中 */
:deep(.n-data-table-th):last-child,
:deep(.n-data-table-td):last-child {
  text-align: center;
}

@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
    padding: 16px;
  }

  .table-actions {
    justify-content: center;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .action-buttons .btn {
    width: 100%;
    justify-content: center;
    min-width: auto;
  }

  /* 弹出框移动端适配 */
  .user-info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .modal-actions {
    flex-direction: column;
    gap: 8px;
  }

  .modal-btn {
    width: 100%;
    justify-content: center;
    min-width: auto;
  }
}
</style>
