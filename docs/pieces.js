/* Illustrated pieces for the museum floor, drawn on a common 100 × 100 grid. */
(function () {
  const shadow = '<ellipse cx="50" cy="88" rx="34" ry="5" fill="#0b1530" opacity=".64"/>';
  const plinth = `
    ${shadow}
    <path d="M19 61 81 61 88 72 12 72Z" fill="#455684" stroke="#132a2a" stroke-width="2"/>
    <path d="M12 72H88V87H12Z" fill="#202c53" stroke="#102224" stroke-width="2" stroke-linejoin="round"/>
    <path d="M13 72H87M15 85H85M20 62H80" fill="none" stroke="#8eabdf" stroke-width="1.7"/>
    <path d="M19 77H81V81H19Z" fill="#344673"/>
    <path d="M16 72V87M84 72V87" stroke="#7284b3" stroke-width=".8"/>
    <path d="M27 67H73" stroke="#8193bd" stroke-width=".8"/>
  `;

  const cat = `
    <ellipse cx="50" cy="86" rx="37" ry="5.5" fill="#0b1530" opacity=".64"/>
    <path d="M69 67C85 56 89 38 80 33 73 29 68 35 72 42" fill="none" stroke="#09161c" stroke-width="13" stroke-linecap="round"/>
    <path d="M73 62C81 54 87 39 79 34 76 32 72 34 72 38" fill="none" stroke="#40565b" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M31 62C40 47 66 49 76 61 81 68 81 79 72 83L62 82 56 73 44 75 36 83 22 83C18 81 20 76 25 73Z" fill="#101d26" stroke="#07161b" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M50 53C61 49 72 54 76 63 66 60 59 64 59 75L53 73 47 68Z" fill="#364651"/>
    <path d="M70 64C60 63 58 72 62 77L72 80" fill="none" stroke="#51666c" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M64 78C71 75 80 77 80 82 80 85 69 85 64 83Z" fill="#f8f9ff"/>
    <path d="M28 75C25 78 18 79 19 83 21 87 33 85 36 82L38 70" fill="#f8f9ff" stroke="#101d26" stroke-width="1.7"/>
    <path d="M28 80 27 84M72 80 72 84" stroke="#919787" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M39 57C37 61 36 68 43 74 45 70 50 66 50 57Z" fill="#edf1fe"/>
    <path d="M44 57C50 57 56 54 61 55L72 50 69 59 60 64 52 62Z" fill="#a32935" stroke="#431f2a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M56 58 67 54 65 57 57 62" fill="#e66a54"/>
    <path d="M27 56C31 62 39 65 48 63L58 58 59 53 49 55 34 52Z" fill="#ca3940" stroke="#641f2d" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M30 58C39 63 46 63 53 59" fill="none" stroke="#ed8061" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M21 35 18 15 35 25Q43 22 51 26L63 16 61 35C68 41 66 53 59 58 50 64 34 62 24 57 15 51 15 42 21 35Z" fill="#111d26" stroke="#08181c" stroke-width="2" stroke-linejoin="round"/>
    <path d="M20 18 24 34 33 28Z" fill="#876264"/>
    <path d="M60 20 54 28 59 34Z" fill="#9e7771"/>
    <path d="M24 36C31 27 49 25 57 35L51 31C42 30 35 33 30 37Z" fill="#40545b"/>
    <path d="M17 43Q26 36 36 45Q27 56 19 50Z" fill="#70c5ad" stroke="#0a1920" stroke-width="1.1"/>
    <path d="M41 45Q52 35 62 42L60 48Q49 57 41 45Z" fill="#8cdac6" stroke="#0a1920" stroke-width="1.1"/>
    <path d="M21 43Q26 40 32 44Q27 51 22 48Z" fill="#b6f5e0"/>
    <path d="M45 44Q52 39 59 43Q55 51 48 49Z" fill="#bdffe9"/>
    <ellipse cx="27.6" cy="45.5" rx="2.3" ry="6" fill="#17262a" transform="rotate(-12 27.6 45.5)"/>
    <ellipse cx="51.5" cy="44.7" rx="2.5" ry="6.2" fill="#17262a" transform="rotate(9 51.5 44.7)"/>
    <circle cx="26.7" cy="42.9" r="1.4" fill="#fefeff"/>
    <circle cx="50.5" cy="42.2" r="1.5" fill="#fefeff"/>
    <path d="M26 53C29 49 35 50 39 51 45 48 53 50 54 55 48 61 32 62 26 55Z" fill="#eef0ff"/>
    <path d="M34 51Q39 48 43 51L39 55Z" fill="#be7976" stroke="#472f39" stroke-width=".7"/>
    <path d="M39 55V56Q36 59 32 56M39 56Q42 59 45 56" fill="none" stroke="#323943" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M28 53 12 50M28 56 13 59M50 53 66 49M50 56 66 58" stroke="#859b97" stroke-width=".9" stroke-linecap="round"/>
    <path d="M18 38Q16 44 18 47M22 32 22 29" fill="none" stroke="#617b7a" stroke-width="1.25" stroke-linecap="round"/>
  `;

  const dog = `
    <ellipse cx="50" cy="88" rx="34" ry="5.5" fill="#0b1530" opacity=".7"/>
    <path d="M28 77 42 78 43 87 26 87Q21 85 28 77ZM58 78 72 77Q81 85 75 87H57Z" fill="#111f2b" stroke="#091921" stroke-width="2"/>
    <path d="M28 82 37 82M63 82H72" stroke="#526578" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M24 56Q30 47 50 47 70 47 76 56L82 74 72 79 69 84H31L28 78 18 75Z" fill="#243c56" stroke="#12242d" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 58 35 54 35 71 28 78 18 74Z" fill="#36597a"/>
    <path d="M65 54 75 57 81 74 72 78 66 69Z" fill="#1e324b"/>
    <path d="M34 56 50 62 66 56 65 72 35 72Z" fill="#426487"/>
    <path d="M20 70Q25 69 30 73L32 78Q25 83 20 78 17 75 20 70ZM80 70Q75 69 70 73L68 79Q75 83 80 78 83 75 80 70Z" fill="#be8a5f" stroke="#3c3d39" stroke-width="1.2"/>
    <path d="M22 75V78M26 75V79M74 75V79M78 75V78" stroke="#80553f" stroke-width="1.2"/>
    <path d="M31 72H69V79H31Z" fill="#142b3c"/>
    <rect x="46" y="72" width="9" height="7" rx="1" fill="#b3cafa"/>
    <rect x="48" y="74" width="5" height="3" fill="#243c56"/>
    <path d="M32 57 46 61 50 71 54 61 67 57" fill="none" stroke="#7793a1" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M24 57 34 53 36 57 25 61ZM76 57 66 53 64 57 75 61Z" fill="#a9bfff"/>
    <path d="M58 62 64 61 64 65 61 68 58 65Z" fill="#becffd"/>
    <path d="M49 64H51M49 68H51M49 82H51" stroke="#c4d7ff" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 31C17 29 16 39 19 46 20 50 25 51 30 48ZM76 31C83 29 84 39 81 46 80 50 75 51 70 48Z" fill="#997052" stroke="#4d4139" stroke-width="2"/>
    <path d="M24 39 25 46M76 39 75 46" stroke="#684b3c" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 30Q50 18 76 30L74 46Q80 60 67 64 60 67 50 62 40 67 31 64 20 60 26 46Z" fill="#c29168" stroke="#544437" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M28 35Q37 27 44 32L39 44 28 49Z" fill="#e0b583"/>
    <path d="M59 32Q70 30 73 39L71 49 61 43Z" fill="#af7958"/>
    <path d="M32 38Q39 36 45 41M55 41Q61 36 68 38" fill="none" stroke="#694b3e" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 42Q35 40 43 44L41 48 33 47ZM57 44Q65 40 70 42L67 47 59 48Z" fill="#cedcff"/>
    <ellipse cx="38" cy="44.7" rx="2.6" ry="3.1" fill="#292d31"/>
    <ellipse cx="62" cy="44.7" rx="2.6" ry="3.1" fill="#292d31"/>
    <circle cx="37.2" cy="43.5" r=".9" fill="#fbfcff"/>
    <circle cx="61.2" cy="43.5" r=".9" fill="#fbfcff"/>
    <path d="M28 39 43 43M72 39 57 43" stroke="#593e32" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M40 46Q48 43 50 47 55 43 62 47 71 52 71 58 66 66 56 60L50 57 44 60Q34 66 29 58 29 51 40 46Z" fill="#ead1a3"/>
    <path d="M39 49Q50 45 61 49L56 55 50 57 44 55Z" fill="#2e3031" stroke="#4f3c33" stroke-width="1"/>
    <path d="M43 49Q50 47 56 49" fill="none" stroke="#64716c" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M50 57V59M38 59Q44 57 50 60 56 57 62 59" fill="none" stroke="#9b6f54" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M39 63 43 62 43 65 39 64ZM61 63 57 62 57 65 61 64Z" fill="#f3f4ff"/>
    <path d="M34 53 32 55M39 55 37 57M66 53 68 55M61 55 63 57" stroke="#ba936b" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M21 24 27 16 50 10 73 16 79 24 73 34Q50 38 27 34Z" fill="#385977" stroke="#172c3a" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M24 23 31 17 50 12 70 17 75 23 50 20Z" fill="#587c97"/>
    <path d="M24 27Q50 22 76 27L74 33Q50 28 26 33Z" fill="#a3804a"/>
    <path d="M26 29Q50 24 74 29" fill="none" stroke="#e9c16f" stroke-width="1.2"/>
    <path d="M26 32Q50 27 74 32L70 37Q50 33 30 37Z" fill="#15283b" stroke="#172c3a" stroke-width="1.4"/>
    <path d="M44 19 50 16 56 19 55 25 50 28 45 25Z" fill="#efcf79" stroke="#987549" stroke-width="1.2"/>
    <path d="M50 19 52 22 50 25 48 22Z" fill="#9f7b46"/>
  `;

  const cup = `
    <ellipse cx="50" cy="79" rx="37" ry="7" fill="#0b1530" opacity=".55"/>
    <path d="M9 67Q27 53 86 62C103 70 69 84 42 81Q11 79 9 67Z" fill="#c2d4fa" stroke="#192f60" stroke-width="2"/>
    <path d="M11 66Q25 56 80 61C113 67 63 81 27 74Q12 72 11 66Z" fill="white" stroke="#2c488c" stroke-width="2"/>
    <path d="M62 40C92 6 103 44 70 53" stroke="#1b2c60" stroke-width="12" fill="none"/>
    <path d="M62 40C92 6 103 44 70 53" stroke="#eef3ff" stroke-width="8" fill="none"/>
    <path d="M16 29Q20 54 34 66Q48 73 61 65Q73 52 75 29Z" fill="#fcfdff" stroke="#213971" stroke-width="2.5"/>
    <path d="M20 34Q34 65 56 66Q24 75 20 34" fill="#c4d5fc"/>
    <path d="M18 31Q44 22 75 30C71 38 24 39 18 31Z" fill="#1b2135"/>
    <path d="M16 29C17 17 75 18 75 29C75 38 17 39 16 29Z" fill="none" stroke="#20396e" stroke-width="2.2"/>
    <path d="M31 54Q49 56 68 43M47 52Q32 44 21 44" fill="none" stroke="#22458e" stroke-width="2"/>
    <path d="M45 51Q42 39 34 39Q33 46 45 51M55 50Q62 45 57 39Q50 41 55 50M54 51Q63 48 66 54Q61 59 54 51M44 53Q43 60 32 59Q35 53 44 53M32 47Q25 51 23 43Q32 42 32 47" fill="#244896"/>
    <path d="M35 63Q48 67 60 61" stroke="#193c84" stroke-width="2" fill="none"/>
    <path d="M9 13L15 20M21 5L23 15M78 8L74 17" fill="none" stroke="#ecf3ff" stroke-width="3.5" stroke-linecap="round"/>
  `;

  const gem = `
    <ellipse cx="50" cy="81" rx="31" ry="6" fill="#0b1530" opacity=".65"/>
    <path d="M16 39 31 22H69L84 39 50 80Z" fill="#771b48" stroke="#3c1838" stroke-width="2" stroke-linejoin="round"/>
    <path d="M16 39 31 22 40 39Z" fill="#df4777"/>
    <path d="M31 22H69L60 39H40Z" fill="#ffd5d3"/>
    <path d="M69 22 84 39H60Z" fill="#bd2d63"/>
    <path d="M16 39H40L50 80Z" fill="#de3469"/>
    <path d="M40 39H60L50 80Z" fill="#a32a5e"/>
    <path d="M60 39H84L50 80Z" fill="#69194c"/>
    <path d="M31 22 40 39 50 80M69 22 60 39 50 80M17 39H83" fill="none" stroke="#f88caa" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M39 23 50 29 61 23M18 40 32 29 35 38Z" fill="#fff1e1"/>
    <path d="M43 42 49 69 51 44Z" fill="#f47c9b"/>
    <path d="M59 43 77 42 55 70Z" fill="#9c255c"/>
    <path d="M49 22 53 23" stroke="#f9fbff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M22 15 25 25 35 28 25 31 22 41 19 31 9 28 19 25Z" fill="#ffedda"/>
    <path d="M77 54 79 60 86 62 79 64 77 71 75 64 68 62 75 60Z" fill="#ffb4c5"/>
  `;

  const coin = `
    <ellipse cx="50" cy="83" rx="27" ry="5.5" fill="#0b1530" opacity=".65"/>
    <g transform="rotate(12 50 50)">
      <ellipse cx="50" cy="17" rx="7" ry="8" fill="none" stroke="#ac7632" stroke-width="4"/>
      <path d="M44 17A6 6 0 0 1 50 10" fill="none" stroke="#c7ddff" stroke-width="1.7" stroke-linecap="round"/>
      <rect x="45" y="21" width="10" height="8" rx="2" fill="#d6a849" stroke="#89602f" stroke-width="1.4"/>
      <path d="M48 22V27M52 22V27" stroke="#ccdefe" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="53" cy="54" r="28" fill="#9f6428" stroke="#62432b" stroke-width="1.8"/>
      <circle cx="49" cy="52" r="28" fill="#e7bd65" stroke="#a17335" stroke-width="1.7"/>
      <circle cx="49" cy="52" r="24.1" fill="#b48a4a" stroke="#d3edff" stroke-width="1.6"/>
      <circle cx="49" cy="52" r="21.5" fill="#eaecff" stroke="#9b723a" stroke-width="1.2"/>
      <path d="M49 30Q32 32 28 48 28 66 45 72 35 64 35 52 35 40 49 30Z" fill="#ffffff" opacity=".38"/>
      <path d="M49 33V37M49 67V71M30 52H34M64 52H68" stroke="#7e5c36" stroke-width="2" stroke-linecap="round"/>
      <path d="M39 35 40 38M58 35 57 38M32 42 35 43M66 42 63 43M32 62 35 61M66 62 63 61M39 69 40 66M58 69 57 66" stroke="#a4814e" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M49 55 39 47 38 44 41 45 49 49 55 37 57 35 57 39 51 55Z" fill="#344648"/>
      <path d="M49 52 61 60" stroke="#aa5d4e" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="49" cy="52" r="2.5" fill="#a37d42" stroke="#e4c07c" stroke-width="1"/>
      <path d="M29 36Q35 26 49 26M40 77Q56 82 68 69" fill="none" stroke="#fcfaff" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M68 75 72 75M73 70 76 70M77 64 79 64" stroke="#d7a853" stroke-width="1.2"/>
    </g>
    <path d="M26 20 28 28 36 30 28 32 26 40 24 32 16 30 24 28Z" fill="#e1eaff"/>
  `;

  const exit = `
    <path d="M14 85 19 41Q23 23 50 12 77 23 81 41L86 85Z" fill="#4ea77a" opacity=".19"/>
    <ellipse cx="50" cy="88" rx="43" ry="6" fill="#83d29b" opacity=".22"/>
    <path d="M22 84V42C22 22 35 13 50 13S78 22 78 42V84Z" fill="#1a3c35" stroke="#0f2628" stroke-width="2.5"/>
    <path d="M25 84V42C25 24 36 17 50 17S75 24 75 42V84Z" fill="#729b66" stroke="#c1c586" stroke-width="1.5"/>
    <path d="M30 83V43C30 28 39 22 50 22S70 28 70 43V83Z" fill="#173b37" stroke="#e0d59a" stroke-width="1.2"/>
    <path d="M36 83V44C36 33 42 28 50 28S64 33 64 44V83Z" fill="#3b956f" stroke="#95d69a" stroke-width="1.8"/>
    <path d="M50 29 61 34 61 81 50 84Z" fill="#296e5b"/>
    <path d="M38 81V44Q38 33 48 31" stroke="#a8e4b3" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M41 47H59V50H41ZM42 78V59H58V78Z" fill="#286852"/>
    <path d="M50 40 38 53H45V66H55V53H62Z" fill="#d8f3c1" stroke="#b1dca6" stroke-width="1" stroke-linejoin="round"/>
    <path d="M35 70 38 70M62 70H65" stroke="#c5d693" stroke-width="2" stroke-linecap="round"/>
    <path d="M17 83H83L88 89H12Z" fill="#294b3d" stroke="#98b77a" stroke-width="1.7"/>
    <path d="M24 87H76" stroke="#d7d59c" stroke-width="1.3"/>
    <rect x="33" y="10" width="34" height="17" rx="2" fill="#d8e8a9" stroke="#7f9d66" stroke-width="1.4"/>
    <path d="M39 15H44M39 15V22H44M39 18.5H43M46 15 51 22M51 15 46 22M54 15V22M57 15H62M59.5 15V22" fill="none" stroke="#284a35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  const bust = `
    ${plinth}
    <ellipse cx="50" cy="65" rx="20" ry="3.8" fill="#152e30" opacity=".65"/>
    <path d="M36 59H64L69 64H31Z" fill="#b5c3e5" stroke="#445686" stroke-width="1.4"/>
    <path d="M31 64H69V67H31Z" fill="#8594b9" stroke="#445686" stroke-width="1"/>
    <path d="M42 52 57 52 60 59H39Z" fill="#dae3f1" stroke="#7884ac" stroke-width="1.2"/>
    <path d="M41 40 40 45 30 48 24 54 30 58 69 58 76 54 70 48 59 44 58 38Z" fill="#b5bfdf" stroke="#6577a5" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M29 50 43 47 54 54 49 58 34 57Z" fill="#cfddff"/>
    <path d="M57 43 70 48 75 54 69 57 60 52 56 50Z" fill="#8695ba"/>
    <path d="M44 48 49 54 56 56M37 49 41 53 49 56M31 53 35 56" fill="none" stroke="#7e8db1" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M45 34 44 45Q50 51 59 45L57 33Z" fill="#8597c2" stroke="#7d82a0" stroke-width="1"/>
    <path d="M39 11Q51 6 63 14L67 24 64 38 57 44 48 42 40 33 36 21Z" fill="#ebeefd" stroke="#7887a8" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M56 13 63 16 66 24 64 36 58 42 55 36 59 29 58 23Z" fill="#a6b6d5"/>
    <path d="M40 17Q48 12 55 15L53 21 47 21 43 25 40 30 37 25Z" fill="#f3f5ff"/>
    <path d="M37 28Q32 25 33 30L38 35 42 34Z" fill="#b5bfdf" stroke="#7887a8" stroke-width="1"/>
    <path d="M42 24Q46 21 50 24M56 24 61 23M49 26 47 34 53 34M49 38Q54 37 57 38" fill="none" stroke="#6c7fa8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37 15Q30 10 37 7 42 2 48 7 54 3 59 8 68 8 70 16L66 22 60 17 55 13 50 18 45 14 40 20 35 23 31 18Z" fill="#bdcbe6" stroke="#7d8eb2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M33 16Q39 8 43 12 46 15 42 16M46 9Q50 6 54 10 56 14 50 14M58 10Q65 10 65 16" fill="none" stroke="#e9f0ff" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M35 10Q38 8 40 9M57 20 61 21" fill="none" stroke="#6b78a5" stroke-width="1.2" stroke-linecap="round"/>
  `;

  const vase = `
    ${plinth}
    <ellipse cx="50" cy="65" rx="23" ry="4" fill="#132a2a" opacity=".65"/>
    <path d="M38 18C25 8 17 25 28 36L37 44 41 39 31 30C25 24 28 19 37 24ZM62 18C75 8 83 25 72 36L63 44 59 39 69 30C75 24 72 19 63 24Z" fill="#b9924e" stroke="#67503e" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M40 10H60L59 24C59 28 74 36 71 47Q69 58 58 61L61 65H39L42 61Q31 58 29 47C26 36 41 28 41 24Z" fill="#b2b5c7" stroke="#565a64" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M41 13H47V29C39 36 35 43 39 52L43 59Q34 55 32 47C30 36 44 29 43 24Z" fill="#e2dee0"/>
    <path d="M55 12 58 25C57 30 71 36 70 45Q69 56 59 60L56 61Q64 46 55 35Z" fill="#7d849e"/>
    <path d="M39 8H61L62 12H38Z" fill="#d2b477" stroke="#8d7148" stroke-width="1.2"/>
    <path d="M40 17H60M40 22H60" fill="none" stroke="#b18c58" stroke-width="1.3"/>
    <path d="M31 39Q50 42 69 39L71 46Q50 50 29 46Z" fill="#34536c"/>
    <path d="M30 40Q50 44 70 40M31 47Q50 50 69 47" fill="none" stroke="#d8b878" stroke-width="1.4"/>
    <path d="M40 42 43 45 46 43 50 46 54 43 57 45 60 42M46 51 50 56 54 51" fill="none" stroke="#d7b778" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 35Q43 30 50 33T64 35M39 58Q50 63 61 58M39 64H61" fill="none" stroke="#b28d54" stroke-width="1.6"/>
    <path d="M45 23V27M36 36 38 33M42 51 45 56" stroke="#ebefff" stroke-width="1.5" stroke-linecap="round"/>
  `;

  const plant = `
    ${plinth}
    <ellipse cx="50" cy="65" rx="22" ry="4" fill="#122a27" opacity=".7"/>
    <path d="M32 41H68L63 62Q50 69 37 62Z" fill="#b17b52" stroke="#654b39" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M35 43H48L45 64 38 62Z" fill="#d1ab75"/>
    <path d="M56 44H65L61 61 54 64Z" fill="#885d49"/>
    <path d="M30 40Q50 37 70 40L68 46Q50 49 32 46Z" fill="#e0b977" stroke="#926444" stroke-width="1.4"/>
    <ellipse cx="50" cy="41" rx="17" ry="3.5" fill="#5c5540" stroke="#e4bb7b" stroke-width="1.1"/>
    <path d="M36 51Q50 54 64 51M37 59Q50 62 63 59" fill="none" stroke="#e2b77a" stroke-width="1.3"/>
    <path d="M49 49 54 55 50 60 46 55Z" fill="#d9b476"/>
    <path d="M50 41Q34 26 15 30M50 41Q31 17 30 7M50 41Q51 22 50 4M50 41Q62 18 75 13M50 41Q66 31 85 31" fill="none" stroke="#c5b878" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M51 39C39 37 21 47 10 27 28 21 42 29 51 39Z" fill="#3c8765" stroke="#205849" stroke-width="1.3"/>
    <path d="M10 27Q29 29 45 37L29 37Q17 35 10 27Z" fill="#78b480"/>
    <path d="M48 38C28 33 19 18 25 5 40 9 48 24 48 38Z" fill="#326f59" stroke="#205849" stroke-width="1.2"/>
    <path d="M25 5Q33 20 45 34L31 23Z" fill="#8bbd87"/>
    <path d="M50 35C38 26 40 8 50 2 62 13 61 28 50 35Z" fill="#5c9f72" stroke="#286350" stroke-width="1.3"/>
    <path d="M50 4Q48 20 50 33L45 20Q44 12 50 4Z" fill="#a3c78a"/>
    <path d="M52 39C51 22 64 9 79 8 79 25 65 35 52 39Z" fill="#387a60" stroke="#205849" stroke-width="1.3"/>
    <path d="M77 10Q63 26 55 36L60 21Q69 12 77 10Z" fill="#81b987"/>
    <path d="M54 40C60 26 76 22 89 29 84 44 64 43 54 40Z" fill="#5b9c73" stroke="#28614d" stroke-width="1.3"/>
    <path d="M87 29Q70 32 57 39L69 29Q79 25 87 29Z" fill="#a6c988"/>
    <path d="M46 39 18 30M46 35 28 12M50 32V9M56 35 74 14M58 38 82 30" fill="none" stroke="#c8ce8d" stroke-width=".8" stroke-linecap="round"/>
    <path d="M20 33 28 31M30 16 37 19M46 19 50 23 54 19M63 24 69 24M73 33 76 36" fill="none" stroke="#b1c788" stroke-width=".8" stroke-linecap="round"/>
  `;

  globalThis.Pieces = { cat, dog, cup, gem, coin, exit, bust, vase, plant };
})();
