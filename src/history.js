const { createApp, ref, computed } = Vue;

const app = createApp({
  setup() {
    // 狀態
    const dateFilter = ref('');
    const idFilter = ref('');
    const showDatePicker = ref(false);
    const showCopyToast = ref(false);
    const selectedDate = ref(null);

    // 排序狀態
    const sortKey = ref('time');
    const sortOrder = ref('desc');

    // 日期選擇器狀態
    const today = new Date();
    const currentYear = ref(today.getFullYear());
    const currentMonth = ref(today.getMonth());

    // 模擬資料
    const records = ref([
      {
        time: '2024/09/04 11:21:00',
        orderNumber: '8888888881',
        gameName: '浴火鳳凰',
        collectTime: 3.08,
        betAmount: 100,
        profit: 308
      },
      {
        time: '2024/09/04 10:15:30',
        orderNumber: '8888888882',
        gameName: '黃金龍',
        collectTime: 2.50,
        betAmount: 200,
        profit: -200
      },
      {
        time: '2024/09/03 18:42:00',
        orderNumber: '8888888883',
        gameName: '浴火鳳凰',
        collectTime: 5.20,
        betAmount: 150,
        profit: 780
      },
      {
        time: '2024/09/03 14:30:00',
        orderNumber: '8888888884',
        gameName: '幸運七',
        collectTime: 1.80,
        betAmount: 100,
        profit: -100
      },
      {
        time: '2024/09/02 20:00:00',
        orderNumber: '8888888885',
        gameName: '黃金龍',
        collectTime: 4.00,
        betAmount: 300,
        profit: 1200
      },
      {
        time: '2024/09/02 16:25:00',
        orderNumber: '8888888886',
        gameName: '浴火鳳凰',
        collectTime: 2.20,
        betAmount: 100,
        profit: -100
      },
      {
        time: '2024/09/01 12:00:00',
        orderNumber: '8888888887',
        gameName: '幸運七',
        collectTime: 3.50,
        betAmount: 500,
        profit: 1750
      }
    ]);

    // 輔助函式
    const isSameDay = (date1, date2) => {
      return date1.getFullYear() === date2.getFullYear() &&
             date1.getMonth() === date2.getMonth() &&
             date1.getDate() === date2.getDate();
    };

    const formatDisplayDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    };

    const formatDateForFilter = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}/${month}/${day}`;
    };

    // 計算屬性：篩選並排序後的紀錄
    const filteredRecords = computed(() => {
      let result = [...records.value];

      // 根據日期篩選
      if (selectedDate.value) {
        const filterDateStr = formatDateForFilter(selectedDate.value);
        result = result.filter(record => record.time.startsWith(filterDateStr));
      }

      // 根據 ID 篩選
      if (idFilter.value.trim()) {
        result = result.filter(record =>
          record.orderNumber.includes(idFilter.value.trim())
        );
      }

      // 排序
      result.sort((a, b) => {
        let aVal = a[sortKey.value];
        let bVal = b[sortKey.value];

        // 時間欄位轉換為 Date 物件比較
        if (sortKey.value === 'time') {
          aVal = new Date(aVal.replace(/\//g, '-'));
          bVal = new Date(bVal.replace(/\//g, '-'));
        } else if (typeof aVal === 'string') {
          // 其他字串比較
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1;
        return 0;
      });

      return result;
    });

    // 計算屬性：日曆格子
    const calendarDays = computed(() => {
      const days = [];
      const firstDay = new Date(currentYear.value, currentMonth.value, 1);
      const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0);
      const startDayOfWeek = firstDay.getDay();

      // 上個月的日期
      const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0).getDate();
      for (let i = startDayOfWeek - 1; i >= 0; i--) {
        days.push({
          date: prevMonthLastDay - i,
          otherMonth: true,
          empty: false,
          isToday: false,
          isSelected: false,
          fullDate: new Date(currentYear.value, currentMonth.value - 1, prevMonthLastDay - i)
        });
      }

      // 當月的日期
      for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = new Date(currentYear.value, currentMonth.value, i);
        const isToday = isSameDay(date, today);
        const isSelected = selectedDate.value && isSameDay(date, selectedDate.value);

        days.push({
          date: i,
          otherMonth: false,
          empty: false,
          isToday,
          isSelected,
          fullDate: date
        });
      }

      // 下個月的日期（補齊到 42 格，6 週）
      const remainingDays = 42 - days.length;
      for (let i = 1; i <= remainingDays; i++) {
        days.push({
          date: i,
          otherMonth: true,
          empty: false,
          isToday: false,
          isSelected: false,
          fullDate: new Date(currentYear.value, currentMonth.value + 1, i)
        });
      }

      return days;
    });

    // 方法
    const closePanel = () => {
      // 通知父視窗（遊戲）關閉頁面
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'closeHistoryPanel' }, '*');
      }
      // 如果有 Unity WebGL 環境
      if (window.unityInstance) {
        window.unityInstance.SendMessage('GameManager', 'OnHistoryPanelClosed');
      }
      console.log('關閉面板');
    };

    const openDatePicker = () => {
      showDatePicker.value = true;
    };

    const closeDatePicker = () => {
      showDatePicker.value = false;
    };

    const selectDate = (day) => {
      if (day.empty) return;

      selectedDate.value = day.fullDate;
      dateFilter.value = formatDisplayDate(day.fullDate);
      closeDatePicker();
    };

    const prevMonth = () => {
      if (currentMonth.value === 0) {
        currentMonth.value = 11;
        currentYear.value--;
      } else {
        currentMonth.value--;
      }
    };

    const nextMonth = () => {
      if (currentMonth.value === 11) {
        currentMonth.value = 0;
        currentYear.value++;
      } else {
        currentMonth.value++;
      }
    };

    const copyId = async () => {
      if (!idFilter.value) return;

      try {
        await navigator.clipboard.writeText(idFilter.value);
        showCopyToast.value = true;
        setTimeout(() => {
          showCopyToast.value = false;
        }, 2000);
      } catch (err) {
        console.error('複製失敗:', err);
      }
    };

    const formatProfit = (value) => {
      if (value >= 0) {
        return '+' + value;
      }
      return value.toString();
    };

    // 排序方法
    const sortBy = (key) => {
      if (sortKey.value === key) {
        // 同一欄位，切換排序順序
        sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
      } else {
        // 不同欄位，設定新的排序欄位，預設降序
        sortKey.value = key;
        sortOrder.value = 'desc';
      }
    };

    return {
      dateFilter,
      idFilter,
      records,
      filteredRecords,
      showDatePicker,
      showCopyToast,
      currentYear,
      currentMonth,
      calendarDays,
      sortKey,
      sortOrder,
      closePanel,
      openDatePicker,
      closeDatePicker,
      selectDate,
      prevMonth,
      nextMonth,
      copyId,
      formatProfit,
      sortBy
    };
  }
});

app.mount('#app');
