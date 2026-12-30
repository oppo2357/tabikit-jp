/* TabiKit JP — Interactive SVG Japanese Room Appliance Control Panels
 * All Japanese labels are live SVG <text> elements (never rasterized).
 * Shared architecture compatible with browser and Node verification.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitAppliances = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const APPLIANCE_PANELS = {
    ac: {
      id: 'ac',
      nameEn: 'Air conditioner remote',
      nameJa: 'エアコン',
      viewBox: '0 0 320 470',
      frame: { x: 24, y: 12, w: 272, h: 446 },
      screen: { x: 44, y: 28, w: 232, h: 90, defaultLine1: '冷房  24℃', defaultLine2: '風量 自動' },
      defaultBtn: 'cool',
      buttons: [
        {
          id: 'power',
          kanji: '運転 / 停止',
          lines: ['運転 / 停止'],
          romaji: 'unten / teishi',
          verdict: 'Turns the air conditioner on or off.',
          explanation: 'Press once to start using the last mode shown on the screen. Press again to turn the unit off completely.',
          tip: 'Some remotes split this into two separate buttons: 運転 (Start) and 停止 (Stop).',
          screen1: '停止',
          screen2: '電源オフ',
          x: 44, y: 134, w: 232, h: 44
        },
        {
          id: 'cool',
          kanji: '冷房',
          lines: ['冷房'],
          romaji: 'reibo',
          verdict: 'Cool mode. Select this before setting temperature.',
          explanation: 'Runs active air cooling to lower the room temperature to the Celsius figure on the display.',
          tip: 'Always press 冷房 (Cool) or 暖房 (Heat) first before pressing 温度 ▲ / ▼. Temperature buttons often do nothing in Dry or Fan mode.',
          screen1: '冷房  24℃',
          screen2: '風量 自動',
          x: 44, y: 190, w: 110, h: 44
        },
        {
          id: 'heat',
          kanji: '暖房',
          lines: ['暖房'],
          romaji: 'danbo',
          verdict: 'Heat mode. Wait 3 to 5 minutes for warm air.',
          explanation: 'Heats the room. Japanese heat pumps preheat the coil first, so the flap opens and stays silent for several minutes before warm air blows.',
          tip: 'Select 暖房 before pressing 温度 ▲ / ▼. In some business hotels with central HVAC, heat or cool may be locked by season.',
          screen1: '暖房  22℃',
          screen2: '風量 自動',
          x: 166, y: 190, w: 110, h: 44
        },
        {
          id: 'dry',
          kanji: '除湿',
          lines: ['除湿'],
          romaji: 'joshitsu',
          verdict: 'Dry (dehumidify) mode.',
          explanation: 'Removes humidity with gentle cooling. Useful on humid summer nights when full Cool mode feels too cold.',
          tip: 'Many units hide or lock manual temperature adjustment while in 除湿 mode. Switch to 冷房 if you want exact temperature control.',
          screen1: '除湿',
          screen2: '弱運転',
          x: 44, y: 244, w: 110, h: 44
        },
        {
          id: 'fan',
          kanji: '送風',
          lines: ['送風'],
          romaji: 'sofu',
          verdict: 'Fan only. Does not cool or heat.',
          explanation: 'Circulates room air without turning on the compressor. Temperature arrows will not cool the room in this mode.',
          tip: 'If the room is still warm after pressing 温度 ▼, check the screen and switch from 送風 to 冷房.',
          screen1: '送風',
          screen2: '温度設定なし',
          x: 166, y: 244, w: 110, h: 44
        },
        {
          id: 'temp_up',
          kanji: '温度 ▲',
          lines: ['温度 ▲'],
          romaji: 'ondo (up)',
          verdict: 'Raises the target temperature by 1°C.',
          explanation: 'Increases the Celsius setpoint (typically up to 30°C). Check the mode indicator at the top of the screen first.',
          tip: 'Set mode (冷房 Cool or 暖房 Heat) before adjusting 温度. 22°C is about 72°F; 25°C is about 77°F.',
          screen1: '冷房  25℃',
          screen2: '設定変更',
          x: 44, y: 300, w: 72, h: 46
        },
        {
          id: 'temp_down',
          kanji: '温度 ▼',
          lines: ['温度 ▼'],
          romaji: 'ondo (down)',
          verdict: 'Lowers the target temperature by 1°C.',
          explanation: 'Decreases the Celsius setpoint (typically down to 18°C). Make sure the screen reads 冷房 for cooling.',
          tip: 'Set mode (冷房 or 暖房) before adjusting 温度. Lowering the number in 暖房 mode only makes the heater stop earlier; it does not blow cold air.',
          screen1: '冷房  21℃',
          screen2: '設定変更',
          x: 124, y: 300, w: 72, h: 46
        },
        {
          id: 'auto',
          kanji: '自動',
          lines: ['自動'],
          romaji: 'jido',
          verdict: 'Auto mode. Picks Cool or Heat automatically.',
          explanation: 'Lets the AC decide whether to cool, dry, or heat based on the room sensor.',
          tip: 'If the room feels too warm or too cold in 自動, switch manually to 冷房 (Cool) or 暖房 (Heat).',
          screen1: '自動  24℃',
          screen2: '風量 自動',
          x: 204, y: 300, w: 72, h: 46
        },
        {
          id: 'fan_speed',
          kanji: '風量',
          lines: ['風量'],
          romaji: 'furyo',
          verdict: 'Changes fan speed.',
          explanation: 'Cycles through 自動 (Auto), 静/しずか (Quiet), 弱 (Low), 中 (Medium), and 強 (High).',
          tip: 'Look for 静 or しずか for quiet sleeping airflow.',
          screen1: '冷房  24℃',
          screen2: '風量 静',
          x: 44, y: 358, w: 110, h: 40
        },
        {
          id: 'vane',
          kanji: '風向',
          lines: ['風向'],
          romaji: 'fuko',
          verdict: 'Adjusts airflow flap direction.',
          explanation: 'Moves the horizontal louver up or down, or toggles スイング (Swing).',
          tip: 'Point cold air slightly upward in Cool mode so it drops evenly across the room.',
          screen1: '冷房  24℃',
          screen2: '風向 スイング',
          x: 166, y: 358, w: 110, h: 40
        },
        {
          id: 'timer',
          kanji: 'タイマー',
          lines: ['タイマー'],
          romaji: 'taima',
          verdict: 'Sets an On or Off timer.',
          explanation: 'Schedules the unit to turn off (切タイマー) or turn on (入タイマー) after a set number of hours.',
          tip: 'If a timer light is blinking on the wall unit and turning your AC off at night, press 取消 (Cancel).',
          screen1: '冷房  24℃',
          screen2: '切タイマー 2時間',
          x: 44, y: 408, w: 110, h: 36
        },
        {
          id: 'cancel',
          kanji: '取消',
          lines: ['取消'],
          romaji: 'torikeshi',
          verdict: 'Cancels an active timer.',
          explanation: 'Clears any scheduled On or Off timer while leaving the air conditioner running.',
          screen1: '冷房  24℃',
          screen2: 'タイマー解除',
          x: 166, y: 408, w: 110, h: 36
        }
      ]
    },

    bath: {
      id: 'bath',
      nameEn: 'Bath & water heater wall panel',
      nameJa: '給湯器',
      viewBox: '0 0 460 296',
      frame: { x: 12, y: 12, w: 436, h: 272 },
      screen: { x: 30, y: 30, w: 168, h: 92, defaultLine1: '給湯 41℃', defaultLine2: 'ふろ 41℃' },
      defaultBtn: 'reheat',
      buttons: [
        {
          id: 'bath_power',
          kanji: '運転',
          lines: ['運転'],
          romaji: 'unten',
          verdict: 'Main hot water power. Must be ON for hot showers.',
          explanation: 'Turns the gas or electric water heater on. If your shower or sink only runs cold water, check that this power light is lit.',
          tip: 'This button may appear on the kitchen wall panel as well. Turning either panel on activates hot water.',
          screen1: '給湯 41℃',
          screen2: '運転中',
          x: 214, y: 30, w: 100, h: 42
        },
        {
          id: 'priority',
          kanji: '優先',
          lines: ['優先'],
          romaji: 'yusen',
          verdict: 'Gives this panel control over water temperature.',
          explanation: 'When a home has both a bathroom panel and a kitchen panel, only the panel with 優先 lit can change the tap temperature.',
          tip: 'If the temperature arrows beep and do nothing, press 優先 once first.',
          screen1: '給湯 41℃',
          screen2: '優先点灯',
          x: 324, y: 30, w: 106, h: 42
        },
        {
          id: 'auto_bath',
          kanji: 'ふろ自動',
          lines: ['ふろ自動'],
          romaji: 'furo jido',
          verdict: 'Fills the tub, then keeps it warm. Put the plug in first.',
          explanation: 'Automatically fills the bathtub through the wall port to the preset temperature and level, chimes when full, and maintains warmth.',
          tip: 'Close the tub drain plug before pressing ふろ自動. Press ふろ自動 again to turn off keep-warm mode before draining.',
          screen1: 'ふろ自動',
          screen2: 'お湯はり中 41℃',
          x: 214, y: 80, w: 100, h: 42
        },
        {
          id: 'reheat',
          kanji: '追いだき',
          lines: ['追いだき'],
          romaji: 'oidaki',
          isHazard: true,
          verdict: 'Reheats bath water. Never press it with an empty tub.',
          explanation: 'Pumps existing water out of the tub, reheats it inside the boiler, and returns it through the lower circulation port.',
          hazardTitle: 'Empty-tub hazard',
          hazardBody: 'Never press 追いだき when the tub is empty or water is below the circulation hole on the tub wall. It does not add new water and can trigger overheating errors or damage the heater. Also avoid using bath salts before reheating.',
          screen1: '追いだき',
          screen2: '循環口確認',
          x: 324, y: 80, w: 106, h: 42
        },
        {
          id: 'tap_temp',
          kanji: '給湯温度',
          lines: ['給湯温度', '▲  ▼'],
          romaji: 'kyuto ondo',
          verdict: 'Sets shower and faucet water temperature.',
          explanation: 'Adjusts hot water coming out of the shower and taps, usually between 37°C and 48°C (40–42°C is typical for a warm shower).',
          tip: 'If the shower has a separate temperature dial on the mixer handle, set the wall panel slightly higher (around 42°C) and fine-tune at the handle.',
          screen1: '給湯 42℃',
          screen2: 'ふろ 41℃',
          x: 30, y: 140, w: 126, h: 52
        },
        {
          id: 'bath_temp',
          kanji: 'ふろ温度',
          lines: ['ふろ温度', '▲  ▼'],
          romaji: 'furo ondo',
          verdict: 'Sets the automatic bathtub fill temperature.',
          explanation: 'Changes the target temperature used by ふろ自動 (Auto fill) and 追いだき (Reheat). Typical Japanese bath warmth is 40–42°C.',
          screen1: '給湯 41℃',
          screen2: 'ふろ 40℃',
          x: 168, y: 140, w: 126, h: 52
        },
        {
          id: 'water_level',
          kanji: '湯量',
          lines: ['湯量'],
          romaji: 'yuryo',
          verdict: 'Adjusts how deep ふろ自動 fills the tub.',
          explanation: 'Changes the target water depth for auto-fill, typically shown as numbered bars or liters.',
          screen1: '給湯 41℃',
          screen2: '湯量 標準',
          x: 306, y: 140, w: 124, h: 52
        },
        {
          id: 'add_hot',
          kanji: 'たし湯',
          lines: ['たし湯'],
          romaji: 'tashiyu',
          verdict: 'Adds about 20 liters of hot water to the tub.',
          explanation: 'Tops up an already-filled bathtub with fresh hot water without starting a full auto-fill cycle.',
          screen1: 'たし湯',
          screen2: '+20L 給湯',
          x: 30, y: 206, w: 92, h: 58
        },
        {
          id: 'cool_water',
          kanji: 'ぬるく',
          lines: ['ぬるく'],
          romaji: 'nuruku',
          verdict: 'Adds cold water to cool the bath.',
          explanation: 'Injects a small amount of unheated water into the tub when the bath feels too hot.',
          screen1: 'ぬるく',
          screen2: 'さし水',
          x: 132, y: 206, w: 92, h: 58
        },
        {
          id: 'intercom',
          kanji: '通話',
          lines: ['通話'],
          romaji: 'tsuwa',
          verdict: 'Room-to-kitchen intercom inside the apartment.',
          explanation: 'Opens a two-way speaker link to the matching water-heater panel in the kitchen. It does not call hotel reception.',
          screen1: '通話中',
          screen2: '台所リモコン',
          x: 234, y: 206, w: 92, h: 58
        },
        {
          id: 'call_bell',
          kanji: '呼出',
          lines: ['呼出'],
          romaji: 'yobidashi',
          verdict: 'Rings the kitchen panel inside the unit.',
          explanation: 'Sounds a chime on the kitchen wall panel to call someone else inside the same house or apartment. It is not an emergency or front-desk button.',
          screen1: '呼出中',
          screen2: '室内チャイム',
          x: 336, y: 206, w: 94, h: 58
        }
      ]
    },

    washer: {
      id: 'washer',
      nameEn: 'Washer-dryer control panel',
      nameJa: '洗濯乾燥機',
      viewBox: '0 0 480 288',
      frame: { x: 12, y: 12, w: 456, h: 264 },
      screen: { x: 30, y: 28, w: 210, h: 66, defaultLine1: '洗乾 標準', defaultLine2: '自動投入 ON' },
      defaultBtn: 'w_auto_detergent',
      buttons: [
        {
          id: 'w_power',
          kanji: '電源 切/入',
          lines: ['電源', '切 / 入'],
          romaji: 'dengen kiri / iri',
          verdict: 'Turns the washer-dryer on or off.',
          explanation: 'Press 入 (On) to wake the panel before choosing a cycle. Press 切 (Off) to power down.',
          screen1: '電源 ON',
          screen2: 'コース選択',
          x: 254, y: 28, w: 94, h: 66
        },
        {
          id: 'w_start',
          kanji: 'スタート / 一時停止',
          lines: ['スタート', '一時停止'],
          romaji: 'sutato / ichiji teishi',
          verdict: 'Starts or pauses the cycle.',
          explanation: 'Press once to weigh the load and begin. When paused, the front drum door stays locked until spinning stops and water drains safely.',
          screen1: '運転中',
          screen2: 'ドアロック',
          x: 358, y: 28, w: 94, h: 66
        },
        {
          id: 'w_wash',
          kanji: '洗濯',
          lines: ['洗濯'],
          romaji: 'sentaku',
          verdict: 'Wash and spin only (no heated drying).',
          explanation: 'Runs wash, rinse, and high-speed spin, then stops so you can hang-dry clothes. Uses cold tap water by default in Japan.',
          screen1: '洗濯 標準',
          screen2: '残 約35分',
          x: 30, y: 112, w: 98, h: 52
        },
        {
          id: 'w_wash_dry',
          kanji: '洗乾',
          lines: ['洗乾', '洗濯乾燥'],
          romaji: 'senkan (sentaku kanso)',
          isHazard: true,
          verdict: 'Wash + Dry continuous cycle. Load half full only.',
          explanation: 'Washes and immediately heat-dries clothes in one cycle (typically 2.5 to 4 hours).',
          hazardTitle: 'Half-capacity drying trap',
          hazardBody: 'Japanese combo washer-dryers hold half as much for drying as for washing (for example, 10 kg wash vs 5 kg dry). Filling the drum full leaves clothes damp and makes the timer keep extending.',
          screen1: '洗乾 標準',
          screen2: '容量半分まで',
          x: 138, y: 112, w: 98, h: 52
        },
        {
          id: 'w_dry',
          kanji: '乾燥',
          lines: ['乾燥'],
          romaji: 'kanso',
          verdict: 'Dry only.',
          explanation: 'Runs heated drying on clothes that are already spun damp. Clean the lint filter (乾燥フィルター) on top of the machine before starting.',
          screen1: '乾燥 標準',
          screen2: 'フィルター確認',
          x: 246, y: 112, w: 98, h: 52
        },
        {
          id: 'w_auto_detergent',
          kanji: '洗剤自動投入',
          lines: ['洗剤', '自動投入'],
          romaji: 'senzai jido tonyu',
          isHazard: true,
          verdict: 'Auto-detergent active. Do not add extra soap if lit.',
          explanation: 'Automatically measures liquid detergent (洗剤) and fabric softener (柔軟剤) from built-in reservoir tanks inside the machine.',
          hazardTitle: 'Auto-detergent double-dosing trap',
          hazardBody: 'If the 洗剤自動投入 indicator is lit, do not pour detergent or drop a pod into the drum or manual tray. Double detergent triggers foam errors, endless extra rinses, or leaks.',
          screen1: '洗剤自動投入',
          screen2: '追加投入不要',
          x: 354, y: 112, w: 98, h: 52
        },
        {
          id: 'w_course',
          kanji: 'コース',
          lines: ['コース'],
          romaji: 'kosu',
          verdict: 'Switches wash course.',
          explanation: 'Cycles through おまかせ / 標準 (Standard), おいそぎ (Quick), おしゃれ着 (Delicates), and 毛布 (Blankets).',
          screen1: 'コース 標準',
          screen2: 'おいそぎ可',
          x: 30, y: 182, w: 98, h: 68
        },
        {
          id: 'w_timer',
          kanji: '予約',
          lines: ['予約'],
          romaji: 'yoyaku',
          verdict: 'Sets finish time in hours, not start delay.',
          explanation: 'Schedules when the laundry finishes (for example, 6時間後 means finished 6 hours from now).',
          tip: 'If the machine sits idle after pressing スタート, check whether 予約 is lit and turn the unit off and on to clear it.',
          screen1: '予約 6時間後',
          screen2: '仕上がり時刻',
          x: 138, y: 182, w: 98, h: 68
        },
        {
          id: 'w_child_lock',
          kanji: 'チャイルドロック',
          lines: ['チャイルド', 'ロック'],
          romaji: 'chairudo rokku',
          verdict: 'Locks door and buttons (hold 3 to 5 seconds).',
          explanation: 'Prevents the door or controls from being opened accidentally. Usually enabled or disabled by holding the button for 3 to 5 seconds.',
          screen1: 'ロック設定',
          screen2: '3秒長押し',
          x: 246, y: 182, w: 98, h: 68
        },
        {
          id: 'w_tub_clean',
          kanji: '槽洗浄',
          lines: ['槽洗浄'],
          romaji: 'so senjo',
          isHazard: true,
          verdict: 'Tub self-clean cycle. Do not put clothes inside.',
          explanation: 'Runs a long high-water maintenance wash to sanitize the empty drum.',
          hazardTitle: 'Not a clothing wash cycle',
          hazardBody: 'Never start 槽洗浄 with laundry inside. It can run for 3 to 11 hours and uses drum-cleaning levels of water.',
          screen1: '槽洗浄',
          screen2: '衣類不可',
          x: 354, y: 182, w: 98, h: 68
        }
      ]
    },

    washlet: {
      id: 'washlet',
      nameEn: 'Washlet bidet wall panel',
      nameJa: '温水洗浄便座',
      viewBox: '0 0 460 276',
      frame: { x: 12, y: 12, w: 436, h: 252 },
      screen: null,
      defaultBtn: 'wl_stop',
      buttons: [
        {
          id: 'wl_stop',
          kanji: '止',
          lines: ['止'],
          romaji: 'tome / tomare',
          verdict: 'Stops all water spray or dryer functions.',
          explanation: 'The main Stop button. Press this immediately to stop Rear Wash, Bidet, or Warm Air Dryer.',
          tip: 'Always locate 止 before testing other buttons. Stand-up sensors also stop spray automatically on modern seats.',
          x: 30, y: 30, w: 92, h: 72
        },
        {
          id: 'wl_rear',
          kanji: 'おしり',
          lines: ['おしり'],
          romaji: 'oshiri',
          verdict: 'Rear warm water wash.',
          explanation: 'Extends the nozzle and sprays warm water for rear cleansing. Press again on some models to toggle oscillating spray (ムーブ).',
          x: 132, y: 30, w: 96, h: 72
        },
        {
          id: 'wl_bidet',
          kanji: 'ビデ',
          lines: ['ビデ'],
          romaji: 'bide',
          verdict: 'Bidet (front wash).',
          explanation: 'Sprays a gentler, wider warm water stream positioned forward for feminine wash.',
          x: 238, y: 30, w: 92, h: 72
        },
        {
          id: 'wl_soft',
          kanji: 'やわらか',
          lines: ['やわらか'],
          romaji: 'yawaraka',
          verdict: 'Soft rear wash.',
          explanation: 'Wider, softer-pressure warm water rear wash for sensitive skin.',
          x: 340, y: 30, w: 90, h: 72
        },
        {
          id: 'wl_pressure',
          kanji: '水勢',
          lines: ['水勢', '弱   強'],
          romaji: 'suisei (jaku / kyo)',
          verdict: 'Adjusts water spray pressure (Weak / Strong).',
          explanation: 'Press 弱 (or -) for gentler pressure, and 強 (or +) for stronger spray while washing.',
          x: 30, y: 118, w: 128, h: 56
        },
        {
          id: 'wl_position',
          kanji: '洗浄位置',
          lines: ['洗浄位置', '前   後'],
          romaji: 'senjo ichi (mae / ushiro)',
          verdict: 'Moves nozzle position forward or back.',
          explanation: 'Press 前 (Front) or 後 (Back) during spray to fine-tune nozzle alignment.',
          x: 168, y: 118, w: 128, h: 56
        },
        {
          id: 'wl_dryer',
          kanji: '乾燥',
          lines: ['乾燥'],
          romaji: 'kanso',
          verdict: 'Warm air dryer.',
          explanation: 'Blows warm air after washing. Press 止 to stop early.',
          x: 306, y: 118, w: 124, h: 56
        },
        {
          id: 'wl_sound',
          kanji: '音姫',
          lines: ['音姫', '流水音'],
          romaji: 'otohime / ryusuion',
          verdict: 'Privacy water sound. Does not flush the toilet.',
          explanation: 'Plays a simulated running-water sound for privacy without wasting water.',
          tip: 'Common mistake: pressing 音姫 or 流水音 will not flush the bowl. Use 流す 大/小 or the silver tank lever.',
          x: 30, y: 190, w: 92, h: 56
        },
        {
          id: 'wl_flush',
          kanji: '流す 大/小',
          lines: ['流す', '大   小'],
          romaji: 'nagasu (dai / sho)',
          verdict: 'Flushes the toilet (Large / Small).',
          explanation: '大 (Large) is a full flush for solids and toilet paper; 小 (Small) is a water-saving flush for liquid only.',
          tip: 'Some toilets also have a manual handle on the tank or flush automatically when you stand up.',
          x: 132, y: 190, w: 96, h: 56
        },
        {
          id: 'wl_seat',
          kanji: '便座温度',
          lines: ['便座温度'],
          romaji: 'benza ondo',
          verdict: 'Heated toilet seat temperature.',
          explanation: 'Cycles seat warmth through 低 (Low), 中 (Medium), 高 (High), and 切 (Off).',
          x: 238, y: 190, w: 92, h: 56
        },
        {
          id: 'wl_nozzle',
          kanji: 'ノズル掃除',
          lines: ['ノズル', '掃除'],
          romaji: 'nozuru soji',
          verdict: 'Self-cleans the spray nozzle.',
          explanation: 'Rinses or extends the nozzle for cleaning. Press again or press 止 to retract it.',
          x: 340, y: 190, w: 90, h: 56
        }
      ]
    }
  };

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPanelSvg(panelId, selectedBtnId) {
    const panel = APPLIANCE_PANELS[panelId] || APPLIANCE_PANELS.ac;
    const activeBtn = panel.buttons.find(function (b) { return b.id === selectedBtnId; }) ||
      panel.buttons.find(function (b) { return b.id === panel.defaultBtn; }) ||
      panel.buttons[0];

    const parts = [];
    parts.push(
      '<svg class="appliance-svg" viewBox="' + panel.viewBox + '" role="group" aria-label="' +
      escapeXml(panel.nameEn + ' (' + panel.nameJa + ')') + '" xmlns="http://www.w3.org/2000/svg">'
    );

    // Outer casing (0px radius, crisp 1.5px stroke)
    parts.push(
      '<rect x="' + panel.frame.x + '" y="' + panel.frame.y + '" width="' + panel.frame.w +
      '" height="' + panel.frame.h + '" fill="#FFFFFF" stroke="#16211D" stroke-width="1.5" />'
    );

    // Optional LCD Screen
    if (panel.screen) {
      const s = panel.screen;
      const isTall = s.h >= 80;
      const line1 = activeBtn.screen1 || s.defaultLine1;
      const line2 = activeBtn.screen2 || s.defaultLine2;
      const titleY = isTall ? s.y + 16 : s.y + 14;
      const line1Y = isTall ? s.y + 54 : s.y + 40;
      const line2Y = isTall ? s.y + s.h - 12 : s.y + s.h - 8;
      parts.push(
        '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h +
        '" fill="#E8ECE9" stroke="#16211D" stroke-width="1" />'
      );
      parts.push(
        '<text x="' + (s.x + 8) + '" y="' + titleY +
        '" font-family="IBM Plex Sans JP, IBM Plex Sans, sans-serif" font-size="10" fill="#4A5852">' +
        escapeXml(panel.nameJa) + '</text>'
      );
      parts.push(
        '<text data-lcd="1" x="' + (s.x + s.w / 2) + '" y="' + line1Y +
        '" text-anchor="middle" font-family="IBM Plex Sans JP, IBM Plex Mono, sans-serif" font-size="' +
        (isTall ? '20' : '14.5') + '" font-weight="700" fill="#16211D">' +
        escapeXml(line1) + '</text>'
      );
      parts.push(
        '<text data-lcd="2" x="' + (s.x + s.w / 2) + '" y="' + line2Y +
        '" text-anchor="middle" font-family="IBM Plex Sans JP, IBM Plex Sans, sans-serif" font-size="' +
        (isTall ? '11.5' : '11') + '" fill="#4A5852">' +
        escapeXml(line2) + '</text>'
      );
    }

    // Interactive SVG buttons with live <text> Kanji
    panel.buttons.forEach(function (btn) {
      const isSelected = btn.id === activeBtn.id;
      const classes = ['svg-btn'];
      if (isSelected) classes.push('is-selected');
      if (btn.isHazard) classes.push('is-hazard-btn');

      const fill = isSelected
        ? (btn.isHazard ? '#B3261E' : '#16211D')
        : '#FFFFFF';
      const stroke = btn.isHazard
        ? '#B3261E'
        : (isSelected ? '#16211D' : '#9AA6A0');
      const textFill = isSelected
        ? '#FFFFFF'
        : (btn.isHazard ? '#B3261E' : '#16211D');

      parts.push(
        '<g class="' + classes.join(' ') + '" data-btn-id="' + escapeXml(btn.id) +
        '" data-hazard="' + (btn.isHazard ? 'true' : 'false') +
        '" role="button" tabindex="0" aria-pressed="' + (isSelected ? 'true' : 'false') +
        '" aria-label="' + escapeXml(btn.kanji + ' — ' + btn.verdict) + '">'
      );
      parts.push(
        '<rect class="btn-bg" x="' + btn.x + '" y="' + btn.y + '" width="' + btn.w +
        '" height="' + btn.h + '" rx="2" fill="' + fill + '" stroke="' + stroke +
        '" stroke-width="' + (btn.isHazard || isSelected ? '1.5' : '1') + '" />'
      );

      // Small corner hazard indicator mark
      if (btn.isHazard) {
        parts.push(
          '<rect data-hazard-dot="true" x="' + (btn.x + btn.w - 8) + '" y="' + (btn.y + 4) +
          '" width="4" height="4" fill="' + (isSelected ? '#FFFFFF' : '#B3261E') + '" />'
        );
      }

      const cx = btn.x + btn.w / 2;
      if (btn.lines.length === 1) {
        const cy = btn.y + btn.h / 2 + 5;
        const fontSize = btn.lines[0].length >= 6 ? 12.5 : (btn.h >= 64 ? 17 : 14);
        parts.push(
          '<text class="btn-label" x="' + cx + '" y="' + cy +
          '" text-anchor="middle" font-family="IBM Plex Sans JP, IBM Plex Sans, sans-serif" font-size="' +
          fontSize + '" font-weight="600" fill="' + textFill + '">' +
          escapeXml(btn.lines[0]) + '</text>'
        );
      } else {
        const cy1 = btn.y + btn.h / 2 - 3;
        const cy2 = btn.y + btn.h / 2 + 14;
        parts.push(
          '<text class="btn-label" x="' + cx + '" y="' + cy1 +
          '" text-anchor="middle" font-family="IBM Plex Sans JP, IBM Plex Sans, sans-serif" font-size="13" font-weight="600" fill="' +
          textFill + '">' + escapeXml(btn.lines[0]) + '</text>'
        );
        parts.push(
          '<text class="btn-sub" x="' + cx + '" y="' + cy2 +
          '" text-anchor="middle" font-family="IBM Plex Sans JP, IBM Plex Sans, sans-serif" font-size="11.5" font-weight="500" fill="' +
          (isSelected ? '#FFFFFF' : '#4A5852') + '">' + escapeXml(btn.lines[1]) + '</text>'
        );
      }

      parts.push('</g>');
    });

    parts.push('</svg>');
    return parts.join('');
  }

  return {
    APPLIANCE_PANELS: APPLIANCE_PANELS,
    renderPanelSvg: renderPanelSvg,
    renderSvg: renderPanelSvg
  };
}));
