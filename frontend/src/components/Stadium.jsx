// A fixed skyline keeps the crowd still when the score updates.
const lights = Array.from({length: 750}, (_, i) => {
  const x = (i * 257) % 740
  const y = 135 + (Math.floor(10000 * Math.abs(Math.sin(i * 73))) % 51) + 26 * Math.sin(x / 240)
  return <circle key={i} cx={x} cy={y} r={i % 6 ? .65 : 1.2}
    fill={['#bee9ff','#56aaa9','#ffe1ae','#62a8f0'][i % 4]} opacity={.28 + (i % 7)/10}/>
})

export default function Stadium() {
  return <svg className="stadium" aria-hidden="true" viewBox="0 0 740 280" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#0b1936"/><stop offset=".65" stopColor="#29658a"/><stop offset="1" stopColor="#093a49"/>
      </linearGradient>
      <radialGradient id="glow"><stop stopColor="white"/><stop offset=".18" stopColor="#aeeeff" stopOpacity=".64"/><stop offset="1" stopColor="#62cfff" stopOpacity="0"/></radialGradient>
      <pattern id="lamps" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.5" fill="white"/></pattern>
      <pattern id="grass" width="60" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="60" height="10" fill="#137464"/><rect width="30" height="10" fill="#1a8873"/></pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0H740V280H0z"/>
    {[100,245,353,542,672].map((x,i)=><g key={x} transform={`translate(${x} ${[33,66,102,89,40][i]}) scale(${[1,.7,.46,.52,1][i]})`}>
      <path d="M-5 170L-2 0H2L6 170" fill="#102b41"/>
      <circle r="124" fill="url(#glow)"/>
      <g transform={`rotate(${x>400?-16:16})`}><rect x="-30" y="-12" width="60" height="24" fill="url(#lamps)"/></g>
    </g>)}
    <path fill="#0b263b" stroke="#6798b0" strokeWidth="3" d="M0 124Q385 201 740 120V280H0Z"/>
    {lights}
    <path fill="none" stroke="#7cb8d9" strokeWidth="3" d="M0 154Q385 223 740 150"/>
    <path fill="none" stroke="#0b293d" strokeWidth="10" d="M0 160Q385 229 740 156"/>
    <ellipse cx="406" cy="267" rx="437" ry="53" fill="url(#grass)" stroke="#9ccdd1" strokeWidth="3"/>
    <ellipse cx="406" cy="267" rx="419" ry="47" fill="none" stroke="#b0dec6"/>
    <ellipse cx="421" cy="258" rx="140" ry="22" fill="none" stroke="#bbe2c8" strokeDasharray="4 4"/>
    <path d="M390 267L437 244H461L422 267Z" fill="#d9bd82"/>
    {[0,1,2].map(i=><path key={i} stroke="#fff" d={`M${405+i*3} 265v-15M${447+i*2} 245v-10`}/>)}
  </svg>
}
