/**
 * Teacher Jack's Saturday Speaking Class — Colors Object Chart (10 items)
 * Flow per item: 1) Slide (object visual) -> 2) English word -> 3) Word + Color
 */
window.CLASS_COLORS = [
  {
    id: 'apple',
    word: 'apple',
    colorName: 'red',
    hex: '#E53935',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M100 58C80 46 44 58 44 104C44 146 68 172 90 172C96 172 98 168 100 168C102 168 104 172 110 172C132 172 156 146 156 104C156 58 120 46 100 58Z" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M100 56C100 40 108 28 120 24" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M102 44C116 32 134 32 140 42C126 52 112 52 102 44Z" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M68 88C64 98 64 114 68 124" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity="0.35"/>
    </svg>`,
  },
  {
    id: 'banana',
    word: 'banana',
    colorName: 'yellow',
    hex: '#F2C94C',
    inkOnColor: '#111111',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M148 38C152 38 158 44 156 52C150 96 122 142 66 158C50 162 36 154 36 146C36 138 46 134 56 132C94 122 124 90 138 46C140 40 144 38 148 38Z" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M148 38L156 26" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M74 140C104 128 128 100 140 66" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
    </svg>`,
  },
  {
    id: 'pumpkin',
    word: 'pumpkin',
    colorName: 'orange',
    hex: '#F27D16',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M100 62C62 62 34 86 34 120C34 154 62 172 100 172C138 172 166 154 166 120C166 86 138 62 100 62Z" stroke="currentColor" stroke-width="5.5"/>
      <path d="M100 62C80 74 72 100 72 120C72 142 82 164 100 172" stroke="currentColor" stroke-width="4.5"/>
      <path d="M100 62C120 74 128 100 128 120C128 142 118 164 100 172" stroke="currentColor" stroke-width="4.5"/>
      <path d="M100 62V172" stroke="currentColor" stroke-width="4"/>
      <path d="M94 62C94 44 102 32 116 28C118 38 112 50 108 62" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'grass',
    word: 'grass',
    colorName: 'green',
    hex: '#2E9E5B',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M36 164C42 122 34 94 26 76C48 92 60 116 64 142C66 106 60 72 52 50C76 74 88 106 90 138C96 96 98 58 102 36C110 68 114 102 114 138C124 104 136 74 150 54C144 86 138 114 138 144C150 116 162 94 176 80C168 108 162 136 164 164H36Z" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <line x1="26" y1="164" x2="174" y2="164" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'tire',
    word: 'tire',
    colorName: 'black',
    hex: '#1C1C20',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" fill-rule="evenodd" clip-rule="evenodd" d="M100 28C60.2 28 28 60.2 28 100C28 139.8 60.2 172 100 172C139.8 172 172 139.8 172 100C172 60.2 139.8 28 100 28ZM100 68C82.3 68 68 82.3 68 100C68 117.7 82.3 132 100 132C117.7 132 132 117.7 132 100C132 82.3 117.7 68 100 68Z" stroke="currentColor" stroke-width="5.5"/>
      <circle cx="100" cy="100" r="14" stroke="currentColor" stroke-width="5"/>
      <line x1="100" y1="68" x2="100" y2="86" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="100" y1="114" x2="100" y2="132" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="68" y1="100" x2="86" y2="100" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="114" y1="100" x2="132" y2="100" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'paper',
    word: 'paper',
    colorName: 'white',
    hex: '#FFFFFF',
    inkOnColor: '#111111',
    isWhite: true,
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M52 28H120L152 60V172H52V28Z" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M120 28V60H152" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <line x1="74" y1="90" x2="130" y2="90" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity="0.32"/>
      <line x1="74" y1="114" x2="130" y2="114" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity="0.32"/>
      <line x1="74" y1="138" x2="112" y2="138" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity="0.32"/>
    </svg>`,
  },
  {
    id: 'flamingo',
    word: 'flamingo',
    colorName: 'pink',
    hex: '#F06292',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="c-fill" d="M118 44C118 32 106 24 96 28C86 32 86 44 92 50C98 56 102 68 96 86C88 86 64 90 54 108C46 122 58 134 80 134C104 134 128 124 136 108C142 96 130 86 114 86C118 70 118 54 118 44Z" stroke="currentColor" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M88 38C78 40 72 48 74 56" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
      <circle cx="102" cy="39" r="3.5" fill="currentColor"/>
      <path d="M96 134V176M86 176H106" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M108 132L122 152L104 160" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'sky',
    word: 'sky',
    colorName: 'blue',
    hex: '#2F80ED',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect class="c-fill" x="28" y="42" width="144" height="116" rx="22" stroke="currentColor" stroke-width="5.5"/>
      <path d="M62 118H126C136 118 144 110 144 100C144 91 137 83 128 82C125 69 114 60 100 60C87 60 76 69 73 81C63 82 54 90 54 100C54 110 56 118 62 118Z" fill="#FFFFFF" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'bear',
    word: 'bear',
    colorName: 'brown',
    hex: '#8B5A2B',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle class="c-fill" cx="56" cy="58" r="22" stroke="currentColor" stroke-width="5.5"/>
      <circle class="c-fill" cx="144" cy="58" r="22" stroke="currentColor" stroke-width="5.5"/>
      <circle class="c-fill" cx="100" cy="108" r="58" stroke="currentColor" stroke-width="5.5"/>
      <ellipse cx="100" cy="124" rx="24" ry="18" fill="#FFFFFF" fill-opacity="0.72" stroke="currentColor" stroke-width="4.5"/>
      <circle cx="80" cy="96" r="5" fill="currentColor"/>
      <circle cx="120" cy="96" r="5" fill="currentColor"/>
      <ellipse cx="100" cy="116" rx="8" ry="5.5" fill="currentColor"/>
      <path d="M92 128C96 133 104 133 108 128" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'flower',
    word: 'flower',
    colorName: 'purple',
    hex: '#8E44AD',
    inkOnColor: '#FFFFFF',
    svg: `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M100 120V176" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M100 154C116 144 130 144 136 152C124 162 110 162 100 154Z" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>
      <circle class="c-fill" cx="100" cy="54" r="24" stroke="currentColor" stroke-width="5"/>
      <circle class="c-fill" cx="136" cy="80" r="24" stroke="currentColor" stroke-width="5"/>
      <circle class="c-fill" cx="122" cy="122" r="24" stroke="currentColor" stroke-width="5"/>
      <circle class="c-fill" cx="78" cy="122" r="24" stroke="currentColor" stroke-width="5"/>
      <circle class="c-fill" cx="64" cy="80" r="24" stroke="currentColor" stroke-width="5"/>
      <circle class="c-center" cx="100" cy="92" r="19" stroke="currentColor" stroke-width="5"/>
    </svg>`,
  },
];
