tailwind.config = {
    theme: {
      extend: {
        colors: {
          /* 黑红蓝主题：az = 电光蓝（主数据色），cr = 猩红（对抗色 / 强调色） */
          base: '#050609',
          panel: '#0C0E14',
          card: '#10131A',
          line: '#232733',
          az: { DEFAULT: '#3B82F6', soft: '#93C5FD', deep: '#1D4ED8' },
          cr: { DEFAULT: '#FF3B4E', soft: '#FF8A96', deep: '#B3122A' }
        },
        fontFamily: {
          sans: ['Inter', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
          num: ['Rajdhani', 'Inter', 'sans-serif']
        }
      }
    }
  };
