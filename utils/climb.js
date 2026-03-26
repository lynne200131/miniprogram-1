const STORAGE_KEY = 'climb-records'

const GRADE_OPTIONS = [
  { label: 'V0', value: 'V0', color: '#94a3b8' },
  { label: 'V1', value: 'V1', color: '#22c55e' },
  { label: 'V2', value: 'V2', color: '#14b8a6' },
  { label: 'V3', value: 'V3', color: '#06b6d4' },
  { label: 'V4', value: 'V4', color: '#3b82f6' },
  { label: 'V5', value: 'V5', color: '#6366f1' },
  { label: 'V6', value: 'V6', color: '#8b5cf6' },
  { label: 'V7', value: 'V7', color: '#ec4899' },
  { label: 'V8', value: 'V8', color: '#ef4444' },
  { label: 'V9', value: 'V9', color: '#f97316' },
  { label: 'V10', value: 'V10', color: '#111827' }
]

const STATUS_OPTIONS = [
  { label: '\u5b8c\u6500', value: 'done', statusText: '\u5b8c\u6500' },
  { label: '\u5c1d\u8bd5\u4e2d', value: 'progress', statusText: '\u5c1d\u8bd5\u4e2d' },
  { label: '\u653e\u5f03', value: 'giveup', statusText: '\u653e\u5f03' }
]

function getStoredRecords() {
  return wx.getStorageSync(STORAGE_KEY) || []
}

function setStoredRecords(records) {
  wx.setStorageSync(STORAGE_KEY, records)
}

function getGradeMeta(grade) {
  return GRADE_OPTIONS.find(item => item.value === grade) || GRADE_OPTIONS[0]
}

function getStatusMeta(status) {
  return STATUS_OPTIONS.find(item => item.value === status) || STATUS_OPTIONS[0]
}

function formatDate(dateText) {
  if (!dateText) {
    return ''
  }
  return dateText.replace(/-/g, '.')
}

function formatDateTime(timestamp) {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hours = `${date.getHours()}`.padStart(2, '0')
  const minutes = `${date.getMinutes()}`.padStart(2, '0')
  return `${year}.${month}.${day} ${hours}:${minutes}`
}

function formatRecordList(records) {
  return records
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(record => {
      const gradeMeta = getGradeMeta(record.grade)
      const statusMeta = getStatusMeta(record.status)
      return {
        ...record,
        gradeColor: gradeMeta.color,
        status: statusMeta.statusText,
        statusKey: statusMeta.value,
        climbDateText: formatDate(record.climbDate),
        createdAtText: formatDateTime(record.createdAt)
      }
    })
}

function persistRecord(record) {
  const records = getStoredRecords()
  const nextRecord = {
    id: `record_${Date.now()}`,
    createdAt: Date.now(),
    ...record
  }
  records.unshift(nextRecord)
  setStoredRecords(records)
  return Promise.resolve(nextRecord)
}

function saveWaitlistEntry() {
  if (!wx.cloud) {
    return Promise.reject(new Error('\u5f53\u524d\u57fa\u7840\u5e93\u4e0d\u652f\u6301\u4e91\u5f00\u53d1'))
  }

  const db = wx.cloud.database()
  return db.collection('waitlist').add({
    data: {
      createdAt: Date.now(),
      source: 'smart-route-beta'
    }
  }).catch(error => {
    const message = error && error.errMsg && error.errMsg.indexOf('collection') !== -1
      ? '\u8bf7\u5148\u5728\u4e91\u6570\u636e\u5e93\u521b\u5efa waitlist \u96c6\u5408'
      : '\u4e91\u5f00\u53d1\u672a\u914d\u7f6e\u5b8c\u6210\uff0c\u8bf7\u5148\u5f00\u901a\u4e91\u73af\u5883'
    return Promise.reject(new Error(message))
  })
}

module.exports = {
  GRADE_OPTIONS,
  STATUS_OPTIONS,
  formatRecordList,
  getStoredRecords,
  persistRecord,
  saveWaitlistEntry
}
