<template>
  <div class="speedlimit-logs">
    <div class="logs-header">
      <div class="logs-info">
        <h3 class="logs-title">操作日志</h3>
        <span class="logs-count">共 {{ pagination.itemCount }} 条记录</span>
      </div>
      <div class="logs-filters">
        <div class="filter-group">
          <n-select
            v-model:value="filters.action"
            placeholder="操作类型"
            clearable
            style="width: 120px"
            :options="actionOptions"
            @update:value="handleFilterChange"
          />
          <n-input
            v-model:value="filters.user_id"
            placeholder="用户ID"
            clearable
            style="width: 120px"
            @update:value="handleFilterChange"
          />
          <button class="btn btn-sm" @click="refreshData" :disabled="loading">
            <n-icon v-if="!loading"><RefreshIcon /></n-icon>
            <n-spin v-if="loading" size="small" />
            {{ loading ? '刷新中...' : '刷新' }}
          </button>
        </div>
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, h, computed } from 'vue'
import { NDataTable } from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { RefreshOutline as RefreshIcon } from '@vicons/ionicons5'
import { autoSpeedlimitApi } from '@/api/admin'

const emit = defineEmits(['close'])
const message = useMessage()

// 响应式数据
const data = ref([])
const loading = ref(false)

const filters = reactive({
  action: null,
  user_id: null,
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100],
})

// 选项数据
const actionOptions = [
  { label: '限速', value: 'limit' },
  { label: '恢复', value: 'restore' },
]

// 格式化函数
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp * 1000)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 表格列定义
const columns = [
  {
    title: 'ID',
    key: 'id',
    width: 80,
    sorter: true,
  },
  {
    title: '用户邮箱',
    key: 'user_email',
    width: 200,
    ellipsis: {
      tooltip: true
    },
  },
  {
    title: '操作类型',
    key: 'action',
    width: 100,
    render: (row) => {
      const actionMap = {
        limit: { type: 'warning', text: '限速' },
        restore: { type: 'success', text: '恢复' },
      }
      const action = actionMap[row.action] || { type: 'default', text: '未知' }
      return h('n-tag', { type: action.type, size: 'small' }, action.text)
    }
  },
  {
    title: '状态变化',
    key: 'status_change',
    width: 150,
    render: (row) => {
      return `${row.old_status_desc} → ${row.new_status_desc}`
    }
  },
  {
    title: '限速变化',
    key: 'speedlimit_change',
    width: 150,
    render: (row) => {
      return `${row.old_speedlimit_desc} → ${row.new_speedlimit_desc}`
    }
  },
  {
    title: '当日流量',
    key: 'daily_percent',
    width: 100,
    render: (row) => {
      if (row.daily_percent === null) return '-'
      const percent = row.daily_percent
      const type = percent >= 90 ? 'error' : percent >= 70 ? 'warning' : 'success'
      return h('n-tag', { type, size: 'small' }, `${percent}%`)
    }
  },
  {
    title: '总流量',
    key: 'total_percent',
    width: 100,
    render: (row) => {
      if (row.total_percent === null) return '-'
      const percent = row.total_percent
      const type = percent >= 90 ? 'error' : percent >= 70 ? 'warning' : 'success'
      return h('n-tag', { type, size: 'small' }, `${percent}%`)
    }
  },
  {
    title: '触发信息',
    key: 'trigger_info',
    width: 200,
    ellipsis: {
      tooltip: true
    },
  },
  {
    title: '操作时间',
    key: 'created_at',
    width: 160,
    render: (row) => formatDate(row.created_at)
  },
]

// 方法
const loadData = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.page,
      per_page: pagination.pageSize,
    }
    
    if (filters.action) {
      params.action = filters.action
    }
    
    if (filters.user_id) {
      params.user_id = parseInt(filters.user_id)
    }
    
    const response = await autoSpeedlimitApi.getLogs(params)
    
    data.value = response.data
    pagination.itemCount = response.total
  } catch (error) {
    message.error('加载日志失败: ' + (error.response?.data?.message || error.message))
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

const handleFilterChange = () => {
  pagination.page = 1
  loadData()
}

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.speedlimit-logs {
  height: 600px;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 12px;
  overflow: hidden;
}

.logs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #f0f0f0;
}

.logs-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.logs-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.logs-count {
  font-size: 14px;
  color: #666;
}

.logs-filters {
  display: flex;
  align-items: center;
}

.filter-group {
  display: flex;
  gap: 12px;
  align-items: center;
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

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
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
}

:deep(.n-data-table-th) {
  background: #f8f9fa;
  font-weight: 600;
}

:deep(.n-data-table-td) {
  border-bottom: 1px solid #f0f0f0;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  background: #f8f9fa;
}

@media (max-width: 768px) {
  .logs-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
    padding: 16px;
  }

  .filter-group {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group > * {
    width: 100%;
  }

  .btn {
    justify-content: center;
  }
}
</style>
