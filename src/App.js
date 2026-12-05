import { useState, useRef, useEffect } from "react";

// ─── Harvest Prediction Engine ────────────────────────────────────────────────
const CROP_DATA = {
  Tomatoes:   { minDays:60,  maxDays:80,  emoji:"🍅", color:"#E05252", marketPeak:[2,3,10,11], stages:["Seedling","Vegetative","Flowering","Fruiting","Harvest"],      tips:{en:"Harvest when firm and fully red. Avoid harvesting during rain.",hi:"पक्के और लाल होने पर काटें।",te:"గట్టిగా ఎర్రగా ఉన్నప్పుడు కోత చేయండి."} },
  Onions:     { minDays:90,  maxDays:120, emoji:"🧅", color:"#A78BFA", marketPeak:[3,4,5,11],  stages:["Seedling","Bulbing","Maturation","Curing","Harvest"],          tips:{en:"Tops must fall and dry before harvest. Cure 2 weeks in shade.",hi:"पत्तियाँ गिरने के बाद काटें।",te:"ఆకులు వాలాకే కోత చేయండి."} },
  Wheat:      { minDays:110, maxDays:150, emoji:"🌾", color:"#F5A623", marketPeak:[3,4,5],     stages:["Germination","Tillering","Jointing","Heading","Harvest"],       tips:{en:"Golden grains, moisture below 14%. Use combine harvester.",hi:"सुनहरे दाने, नमी 14% से कम।",te:"బంగారు గింజలు, తేమ 14% తక్కువ."} },
  Rice:       { minDays:100, maxDays:130, emoji:"🌿", color:"#3DD68C", marketPeak:[9,10,11,0], stages:["Seedling","Tillering","Panicle","Ripening","Harvest"],          tips:{en:"80% golden grains. Drain field 10 days before harvest.",hi:"80% दाने सुनहरे।",te:"80% గింజలు బంగారు."} },
  Potatoes:   { minDays:70,  maxDays:120, emoji:"🥔", color:"#d97706", marketPeak:[1,2,3,10],  stages:["Sprouting","Vegetative","Tuber Init","Bulking","Harvest"],      tips:{en:"Harvest when foliage yellows. Avoid bruising tubers.",hi:"पत्तियाँ पीली होने पर खोदें।",te:"ఆకులు పసుపుపడినప్పుడు తవ్వండి."} },
  Corn:       { minDays:60,  maxDays:100, emoji:"🌽", color:"#facc15", marketPeak:[6,7,8,9],   stages:["Germination","Vegetative","Tasseling","Silking","Harvest"],      tips:{en:"Harvest when silks brown and kernels milky. Check with thumbnail.",hi:"रेशम भूरे हों और दाने दूधिया। नाखून से जांचें।",te:"జుట్టు గోధుమ, గింజలు పాలవంటివి."} },
  Soybeans:   { minDays:75,  maxDays:120, emoji:"🫘", color:"#84cc16", marketPeak:[9,10,11],   stages:["Emergence","Vegetative","Flowering","Pod Fill","Harvest"],       tips:{en:"Harvest when 95% pods are brown. Moisture <13%.",hi:"95% फलियाँ भूरी होने पर काटें।",te:"95% చిక్కుళ్ళు గోధుమ రంగులో ఉన్నప్పుడు."} },
  Sugarcane:  { minDays:270, maxDays:365, emoji:"🎋", color:"#22d3ee", marketPeak:[10,11,0,1], stages:["Germination","Tillering","Grand Growth","Ripening","Harvest"],   tips:{en:"Harvest when cane is 10-12 months old. Brix >18%.",hi:"10-12 महीने में काटें। ब्रिक्स 18% से ज्यादा।",te:"10-12 నెలలలో కోత. బ్రిక్స్ 18% కంటే ఎక్కువ."} },
  Cotton:     { minDays:150, maxDays:180, emoji:"🌸", color:"#e5e7eb", marketPeak:[9,10,11,0], stages:["Emergence","Square","Flowering","Boll Dev","Harvest"],           tips:{en:"Harvest when 60% bolls open. Pick in dry weather.",hi:"60% बोल खुलने पर काटें। सूखे में चुनें।",te:"60% పింజలు తెరుచుకున్నప్పుడు. పొడి వాతావరణంలో."} },
  Cauliflower:{ minDays:55,  maxDays:80,  emoji:"🥦", color:"#142433", marketPeak:[11,0,1,2],  stages:["Seedling","Vegetative","Curd Init","Curd Dev","Harvest"],        tips:{en:"Harvest when curd is white, firm and compact.",hi:"सफेद, ठोस और कॉम्पैक्ट होने पर काटें।",te:"తెల్లగా, గట్టిగా ఉన్నప్పుడు కోత."} },
  Chillies:   { minDays:70,  maxDays:120, emoji:"🌶️", color:"#E05252", marketPeak:[1,2,3,10],  stages:["Seedling","Vegetative","Flowering","Fruiting","Harvest"],        tips:{en:"Harvest green or red depending on market. Pick regularly.",hi:"हरे या लाल बाजार अनुसार तोड़ें। नियमित तोड़ें।",te:"ఆకుపచ్చ లేదా ఎరుపు మార్కెట్ బట్టి."} },
  Groundnut:  { minDays:90,  maxDays:130, emoji:"🥜", color:"#b45309", marketPeak:[9,10,11,0], stages:["Germination","Vegetative","Pegging","Pod Fill","Harvest"],       tips:{en:"Harvest when leaves yellow. Dry pods in field 3-4 days.",hi:"पत्तियाँ पीली होने पर निकालें। 3-4 दिन खेत में सुखाएं।",te:"ఆకులు పసుపుపడినప్పుడు. పొలంలో 3-4 రోజులు ఆరబెట్టండి."} },
  Turmeric:   { minDays:210, maxDays:270, emoji:"🟡", color:"#FFD166", marketPeak:[0,1,2,3],   stages:["Sprouting","Vegetative","Tillering","Maturation","Harvest"],      tips:{en:"Harvest 7-9 months after planting. Rhizomes turn yellow.",hi:"7-9 महीने बाद खोदें। प्रकंद पीले हों।",te:"7-9 నెలల తర్వాత తవ్వండి. దుంపలు పసుపు రంగులో."} },
  Garlic:     { minDays:120, maxDays:180, emoji:"🧄", color:"#f5f5f4", marketPeak:[3,4,5],     stages:["Clove Planting","Shoot","Bulb Init","Bulb Dev","Harvest"],        tips:{en:"Harvest when 50% leaves brown. Cure 3-4 weeks.",hi:"50% पत्तियाँ भूरी होने पर काटें। 3-4 हफ्ते सुखाएं।",te:"50% ఆకులు గోధుమ రంగులో. 3-4 వారాలు ఆరబెట్టండి."} },
  Banana:     { minDays:270, maxDays:365, emoji:"🍌", color:"#fde047", marketPeak:[0,1,2,11],  stages:["Sucker","Vegetative","Bunch Init","Bunch Dev","Harvest"],         tips:{en:"Harvest when fingers rounded and skin light green.",hi:"जब उँगलियाँ गोल और हल्की हरी हों तब काटें।",te:"వేళ్ళు గుండ్రంగా, తేలికపాటి ఆకుపచ్చగా ఉన్నప్పుడు."} },
  Mango:      { minDays:90,  maxDays:120, emoji:"🥭", color:"#fb923c", marketPeak:[3,4,5,6],   stages:["Flowering","Fruit Set","Dev","Maturation","Harvest"],            tips:{en:"Harvest mature fruit. Color change + hollow sound on tapping.",hi:"पका फल तोड़ें। रंग बदले + ठोकने पर खोखली आवाज।",te:"పరిపక్వ పండు. రంగు మారినప్పుడు + తట్టినప్పుడు బోలు శబ్దం."} },
};

function predictHarvest(cropName, plantDate) {
  const cd = CROP_DATA[cropName]; if (!cd || !plantDate) return null;
  const plant = new Date(plantDate);
  const addDays = (d,n) => { const r=new Date(d); r.setDate(d.getDate()+n); return r; };
  const minH = addDays(plant, cd.minDays), maxH = addDays(plant, cd.maxDays);
  const optS = addDays(plant, Math.round(cd.minDays + (cd.maxDays-cd.minDays)*0.35));
  const optE = addDays(plant, Math.round(cd.minDays + (cd.maxDays-cd.minDays)*0.75));
  const today = new Date();
  const elapsed = Math.max(0, Math.min(cd.maxDays, Math.round((today-plant)/86400000)));
  const progress = Math.round((elapsed/cd.maxDays)*100);
  const stageIdx = Math.min(4, Math.floor((elapsed/cd.maxDays)*5));
  const isMarketPeak = cd.marketPeak.includes(optS.getMonth());
  const daysToHarvest = Math.max(0, Math.round((optS-today)/86400000));
  return { minH, maxH, optS, optE, progress, stageIdx, isMarketPeak, daysToHarvest,
           score: isMarketPeak?94:72, elapsed, totalDays:cd.maxDays, cd };
}

function fmtDate(d, mNames) {
  if (!d) return "—";
  return `${d.getDate()} ${mNames[d.getMonth()]} ${d.getFullYear()}`;
}


// ─── AI Crop Growth Illustration ──────────────────────────────────────────────
function CropIllustration({ crop, progress }) {
  const cd = CROP_DATA[crop]; if (!cd) return null;
  const pct = progress/100;
  const W=340, H=195;
  const groundY = H*0.68;
  const stemH = 18 + pct*82;
  const sunX = 40 + pct*250;
  const sunY = 44 - Math.sin(pct*Math.PI)*22;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",borderRadius:12,display:"block"}}>
      <defs>
        <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pct>0.6?"#1a2f1a":"#2D4A33"}/>
          <stop offset="100%" stopColor={pct>0.6?"#F5A623":"#3DD68C"}/>
        </linearGradient>
        <linearGradient id="cgnd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d2b1f"/><stop offset="100%" stopColor="#1a0f08"/>
        </linearGradient>
        <radialGradient id="csun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD166" stopOpacity="0.85"/>
          <stop offset="100%" stopColor="#FFD166" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={cd.color} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={cd.color} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#csky)"/>
      {pct<0.4&&[20,60,100,140,180,220,270,310].map((x,i)=>(
        <circle key={i} cx={x} cy={8+((i*31)%28)} r="1.3" fill="white" opacity={0.3+(i%3)*0.15}/>
      ))}
      <circle cx={sunX} cy={sunY} r="28" fill="url(#csun)"/>
      <circle cx={sunX} cy={sunY} r="13" fill={pct>0.8?"#F5A623":"#FFD166"} opacity="0.9"/>
      {pct>0.2&&pct<0.9&&<g opacity="0.55"><ellipse cx={220} cy={36} rx={30} ry={12} fill="#3DD68C"/><ellipse cx={244} cy={31} rx={20} ry={10} fill="#3DD68C"/></g>}
      <rect x={0} y={groundY} width={W} height={H-groundY} fill="url(#cgnd)"/>
      {[0,1,2].map(r=><ellipse key={r} cx={W/2} cy={groundY+7+r*11} rx={110-r*22} ry={4} fill="#5c3d2e" opacity={0.4-r*0.08}/>)}
      {[0,1,2,3,4].map(i=>{
        const x=38+i*64, h=stemH*(0.7+(i%2)*0.3), isMature=progress>70;
        return (
          <g key={i}>
            <line x1={x} y1={groundY} x2={x} y2={groundY-h} stroke={isMature?"#3DD68C":"#22c55e"} strokeWidth={i===2?3:2} strokeLinecap="round"/>
            {progress>15&&<>
              <ellipse cx={x-11} cy={groundY-h*0.4} rx={13} ry={5} fill={isMature?"#3DD68C":"#F5A623"} opacity="0.9" transform={`rotate(-20,${x-11},${groundY-h*0.4})`}/>
              <ellipse cx={x+11} cy={groundY-h*0.62} rx={13} ry={5} fill={isMature?"#3DD68C":"#F5A623"} opacity="0.9" transform={`rotate(20,${x+11},${groundY-h*0.62})`}/>
            </>}
            {progress>50&&<>
              {crop==="Tomatoes"&&<circle cx={x} cy={groundY-h} r={i===2?13:8} fill={progress>75?"#E05252":"#f97316"} opacity="0.95"/>}
              {crop==="Onions"&&<ellipse cx={x} cy={groundY-h+6} rx={i===2?11:7} ry={i===2?15:10} fill={progress>75?"#A78BFA":"#A78BFA"} opacity="0.9"/>}
              {crop==="Wheat"&&[-3,-1,1,3].map((dx,j)=><ellipse key={j} cx={x+dx} cy={groundY-h-(j%2)*7} rx={3} ry={6} fill={progress>75?"#F5A623":"#FFD166"} opacity="0.9"/>)}
              {crop==="Rice"&&[-4,-2,0,2,4].map((dx,j)=><ellipse key={j} cx={x+dx} cy={groundY-h-(j%3)*4} rx={2} ry={5} fill={progress>75?"#3DD68C":"#3DD68C"} opacity="0.85"/>)}
            </>}
          </g>
        );
      })}
      {progress>80&&<ellipse cx={W/2} cy={groundY-stemH*0.8} rx={85} ry={65} fill="url(#cglow)" opacity="0.55"/>}
      <rect x={10} y={H-20} width={W-20} height={7} rx={3} fill="#142433" opacity="0.7"/>
      <rect x={10} y={H-20} width={(W-20)*pct} height={7} rx={3} fill={cd.color} opacity="0.9"/>
      <rect x={8} y={H-38} width={130} height={16} rx={4} fill="#142433" opacity="0.75"/>
      <text x={14} y={H-26} fontSize="10" fill={cd.color} fontWeight="700">
        {cd.stages[Math.min(4,Math.floor(pct*5))]} — {progress}% grown
      </text>
    </svg>
  );
}

// ─── Route Map Modal ──────────────────────────────────────────────────────────
const CITY_COORDS = {
  "Nashik, MH":       {lat:19.9975,lng:73.7898,label:"Nashik"},
  "Pune, MH":         {lat:18.5204,lng:73.8567,label:"Pune"},
  "Nagpur, MH":       {lat:21.1458,lng:79.0882,label:"Nagpur"},
  "Mumbai Market":    {lat:18.9388,lng:72.8354,label:"Mumbai"},
  "Hyderabad Market": {lat:17.3850,lng:78.4867,label:"Hyderabad"},
  "Delhi Market":     {lat:28.6139,lng:77.2090,label:"Delhi"},
  "Bangalore Market": {lat:12.9716,lng:77.5946,label:"Bangalore"},
  "Chennai Market":   {lat:13.0827,lng:80.2707,label:"Chennai"},
  "Kolkata Market":   {lat:22.5726,lng:88.3639,label:"Kolkata"},
  "Ahmedabad, GJ":    {lat:23.0225,lng:72.5714,label:"Ahmedabad"},
  "Jaipur, RJ":       {lat:26.9124,lng:75.7873,label:"Jaipur"},
  "Lucknow, UP":      {lat:26.8467,lng:80.9462,label:"Lucknow"},
  "Amritsar, PB":     {lat:31.6340,lng:74.8723,label:"Amritsar"},
  "Coimbatore, TN":   {lat:11.0168,lng:76.9558,label:"Coimbatore"},
  "Warangal, TS":     {lat:17.9784,lng:79.5941,label:"Warangal"},
};

// Haversine distance → km, then * 1.35 road winding factor
function haversineKm(lat1,lng1,lat2,lng2){
  const R=6371,dLat=(lat2-lat1)*Math.PI/180,dLng=(lng2-lng1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return Math.round(R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)));
}
function calcDistance(from,to){
  const f=CITY_COORDS[from],t=CITY_COORDS[to];
  if(!f||!t) return null;
  return Math.round(haversineKm(f.lat,f.lng,t.lat,t.lng)*1.35);
}
function estTravelTime(km){
  if(!km) return "—";
  const h=Math.floor(km/55),m=Math.round((km/55-h)*60);
  return h>0?`${h}h ${m>0?m+"m":""}`:`${m}m`;
}
// Pure SVG India map — no iframe, no internet needed, works in VS Code
function IndiaMapSVG({fromKey, toKey}) {
  const W=400, H=380;
  // Lat/lng bounds of India viewport
  const LAT_MIN=8, LAT_MAX=37, LNG_MIN=68, LNG_MAX=98;
  const project=(lat,lng)=>({
    x:((lng-LNG_MIN)/(LNG_MAX-LNG_MIN))*(W-40)+20,
    y:((LAT_MAX-lat)/(LAT_MAX-LAT_MIN))*(H-40)+20,
  });

  // Simplified India coastline + state boundary points (lat,lng pairs)
  const indiaOutline=[
    [8.4,77.5],[8.1,78.2],[8.6,78.8],[9.5,79.3],[10.3,79.8],[11.0,79.9],[11.5,79.7],
    [12.0,80.3],[13.1,80.3],[13.6,80.2],[14.7,80.3],[15.9,80.5],[16.9,82.3],[17.7,83.3],
    [18.8,84.7],[19.3,85.0],[20.3,86.7],[20.9,87.0],[21.5,87.5],[22.3,87.8],[22.7,88.2],
    [23.1,88.4],[23.6,90.5],[24.0,91.7],[24.9,92.0],[25.6,89.9],[26.1,89.8],[26.6,88.9],
    [27.1,88.8],[27.5,88.1],[28.2,88.6],[28.5,77.8],[29.5,73.9],[30.7,72.5],[32.3,74.1],
    [34.0,74.0],[34.5,75.3],[35.5,77.8],[36.0,75.5],[35.0,77.0],[33.7,76.5],[32.5,78.5],
    [31.1,79.5],[30.0,80.2],[29.0,80.5],[28.0,80.3],[27.0,81.0],[26.3,83.9],[25.3,83.2],
    [24.5,83.6],[23.7,86.1],[23.0,80.4],[22.0,76.8],[21.5,73.0],[20.4,72.9],[19.6,72.8],
    [18.9,72.8],[17.8,73.0],[16.6,73.3],[15.3,74.0],[14.0,74.5],[12.8,74.8],[11.9,75.4],
    [11.2,75.7],[10.5,76.1],[9.8,76.5],[8.9,76.8],[8.4,77.5],
  ];

  // River-like internal lines (major roads/rivers approximation)
  const roads=[
    [[28.6,77.2],[27.2,78.0],[25.5,81.9],[25.3,83.0]], // Delhi→Allahabad→Varanasi
    [[19.1,72.9],[18.5,73.9],[17.7,74.0],[16.8,74.5],[15.5,73.8],[13.0,74.9],[11.0,75.9]], // Mumbai coast
    [[22.6,88.4],[21.5,87.5],[20.3,86.7],[17.4,78.5],[17.0,80.0]], // Kolkata→Hyderabad
    [[28.6,77.2],[26.9,75.8],[24.6,73.7],[23.0,72.6],[22.3,70.8]], // Delhi→Ahmedabad
    [[13.1,80.3],[12.9,77.6],[11.0,76.9],[9.9,76.3],[8.5,77.0]], // Chennai→Bangalore→Kochi
  ];

  const pts=indiaOutline.map(([la,ln])=>project(la,ln));
  const outline=pts.map((p,i)=>`${i===0?"M":"L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")+" Z";

  const from=CITY_COORDS[fromKey], to=CITY_COORDS[toKey];
  const fp=from?project(from.lat,from.lng):null;
  const tp=to?project(to.lat,to.lng):null;
  const routePath=fp&&tp?`M ${fp.x.toFixed(1)} ${fp.y.toFixed(1)} Q ${((fp.x+tp.x)/2).toFixed(1)} ${(Math.min(fp.y,tp.y)-40).toFixed(1)} ${tp.x.toFixed(1)} ${tp.y.toFixed(1)}`:"";

  // All cities as dots
  const cities=Object.entries(CITY_COORDS);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",borderRadius:12,background:"#0a1628",display:"block"}}>
      {/* Ocean background dots */}
      {[20,60,100,340,370,380,30,390].map((x,i)=>(
        <circle key={i} cx={x} cy={10+i*12} r="1.2" fill="#1e3a5f" opacity="0.6"/>
      ))}

      {/* India land fill */}
      <path d={outline} fill="#142433" stroke="#1e4060" strokeWidth="1.5" strokeLinejoin="round"/>

      {/* Internal road lines */}
      {roads.map((road,ri)=>{
        const rpts=road.map(([la,ln])=>project(la,ln));
        const d=rpts.map((p,i)=>`${i===0?"M":"L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
        return <path key={ri} d={d} fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4,3" opacity="0.7"/>;
      })}

      {/* All city dots */}
      {cities.map(([key,c])=>{
        const p=project(c.lat,c.lng);
        const isFrom=key===fromKey, isTo=key===toKey;
        if(isFrom||isTo) return null; // drawn separately
        return (
          <g key={key}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#1e4060" stroke="#2a5a80" strokeWidth="1"/>
            <text x={p.x} y={p.y-6} textAnchor="middle" fontSize="7" fill="#4a7a9b" fontWeight="600">{c.label}</text>
          </g>
        );
      })}

      {/* Animated route arc */}
      {routePath&&<>
        <path d={routePath} fill="none" stroke="rgba(61,214,140,0.2)" strokeWidth="8"/>
        <path d={routePath} fill="none" stroke="#3DD68C" strokeWidth="2.5" strokeDasharray="8,5" opacity="0.9"/>
        {/* Animated truck dot */}
        <circle r="6" fill="#FFD166" stroke="#0a1628" strokeWidth="1.5">
          <animateMotion dur="3s" repeatCount="indefinite" path={routePath}/>
        </circle>
      </>}

      {/* FROM pin */}
      {fp&&<>
        <circle cx={fp.x} cy={fp.y} r="20" fill="#F5A623" opacity="0.15"/>
        <circle cx={fp.x} cy={fp.y} r="10" fill="#F5A623" stroke="#0a1628" strokeWidth="2"/>
        <text x={fp.x} y={fp.y+4} textAnchor="middle" fontSize="10">🌾</text>
        <rect x={fp.x-22} y={fp.y+13} width={44} height={13} rx={6} fill="#0a1628" opacity="0.85"/>
        <text x={fp.x} y={fp.y+23} textAnchor="middle" fontSize="8.5" fill="#F5A623" fontWeight="800">{from.label}</text>
      </>}

      {/* TO pin */}
      {tp&&<>
        <circle cx={tp.x} cy={tp.y} r="20" fill="#3DD68C" opacity="0.15"/>
        <circle cx={tp.x} cy={tp.y} r="10" fill="#3DD68C" stroke="#0a1628" strokeWidth="2"/>
        <text x={tp.x} y={tp.y+4} textAnchor="middle" fontSize="10">🏪</text>
        <rect x={tp.x-24} y={tp.y+13} width={48} height={13} rx={6} fill="#0a1628" opacity="0.85"/>
        <text x={tp.x} y={tp.y+23} textAnchor="middle" fontSize="8.5" fill="#3DD68C" fontWeight="800">{to.label}</text>
      </>}

      {/* Distance label on arc midpoint */}
      {fp&&tp&&(()=>{
        const distKm=calcDistance(fromKey,toKey);
        if(!distKm) return null;
        const mx=((fp.x+tp.x)/2), my=Math.min(fp.y,tp.y)-36;
        return (<>
          <rect x={mx-28} y={my-10} width={56} height={18} rx={9} fill="#0a1628" stroke="#3DD68C" strokeWidth="1.5"/>
          <text x={mx} y={my+4} textAnchor="middle" fontSize="10" fill="#3DD68C" fontWeight="900">{distKm} km</text>
        </>);
      })()}
    </svg>
  );
}

function RouteMap({job,onClose,t}) {
  const from=CITY_COORDS[job.pickupFrom]||{lat:19.9975,lng:73.7898,label:job.pickupFrom};
  const to=CITY_COORDS[job.deliverTo]||{lat:18.9388,lng:72.8354,label:job.deliverTo};
  const distKm=calcDistance(job.pickupFrom,job.deliverTo);
  const travelT=estTravelTime(distKm);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#0d1f35",border:"1px solid rgba(61,214,140,0.15)",borderRadius:20,width:"100%",maxWidth:480,maxHeight:"92vh",overflowY:"auto"}}>
        {/* Header */}
        <div style={{padding:"14px 18px",borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{color:"#E8EFF5",fontWeight:800,fontSize:16}}>🗺️ Route Map</div>
            <div style={{color:"#3DD68C",fontSize:12,marginTop:2}}>{from.label} → {to.label}</div>
          </div>
          <button onClick={onClose} style={{background:"#0E1F2B",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,color:"#7A9BB5",cursor:"pointer",padding:"6px 14px",fontSize:14}}>✕ Close</button>
        </div>

        <div style={{padding:16}}>
          {/* India SVG Map */}
          <IndiaMapSVG fromKey={job.pickupFrom} toKey={job.deliverTo}/>

          {/* Journey details */}
          <div style={{marginTop:12,background:"rgba(10,22,40,0.8)",borderRadius:12,padding:14,border:"1px solid rgba(61,214,140,0.1)"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
              <div style={{flex:1}}>
                <div style={{fontSize:9,color:"#7A9BB5",fontWeight:700,letterSpacing:"0.07em",marginBottom:3}}>📍 PICKUP</div>
                <div style={{fontSize:13,fontWeight:800,color:"#F5A623"}}>{job.pickupFrom}</div>
              </div>
              <div style={{fontSize:22,color:"#3DD68C"}}>→</div>
              <div style={{flex:1,textAlign:"right"}}>
                <div style={{fontSize:9,color:"#7A9BB5",fontWeight:700,letterSpacing:"0.07em",marginBottom:3}}>🛒 DELIVERY</div>
                <div style={{fontSize:13,fontWeight:800,color:"#3DD68C"}}>{job.deliverTo}</div>
              </div>
            </div>

            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {[
                {icon:"📏",label:"Distance",val:distKm?`${distKm} km`:"—",c:"#3DD68C"},
                {icon:"⏱️",label:"Est. Time",val:travelT,c:"#60A5FA"},
                {icon:"⛽",label:"Est. Fuel",val:distKm?`Rs ${Math.round(distKm*3.2)}`:"—",c:"#F5A623"},
              ].map((s,i)=>(
                <div key={i} style={{background:"rgba(14,31,43,0.9)",borderRadius:10,padding:"10px 6px",textAlign:"center",border:"1px solid rgba(255,255,255,0.04)"}}>
                  <div style={{fontSize:20,marginBottom:4}}>{s.icon}</div>
                  <div style={{fontSize:14,fontWeight:900,color:s.c}}>{s.val}</div>
                  <div style={{fontSize:9,color:"#7A9BB5",marginTop:3,fontWeight:600}}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Crop & people info */}
          <div style={{marginTop:10,display:"flex",gap:6,flexWrap:"wrap"}}>
            {job.crop&&<span style={{background:"rgba(61,214,140,0.1)",border:"1px solid rgba(61,214,140,0.2)",borderRadius:20,padding:"4px 12px",fontSize:12,color:"#3DD68C",fontWeight:700}}>{CROP_DATA[job.crop]?.emoji||"🌾"} {job.crop} · {job.qty} kg</span>}
            {job.farmerName&&<span style={{background:"rgba(245,166,35,0.1)",border:"1px solid rgba(245,166,35,0.2)",borderRadius:20,padding:"4px 12px",fontSize:12,color:"#F5A623",fontWeight:700}}>👨‍🌾 {job.farmerName}</span>}
            {job.buyerName&&<span style={{background:"rgba(96,165,250,0.1)",border:"1px solid rgba(96,165,250,0.2)",borderRadius:20,padding:"4px 12px",fontSize:12,color:"#60A5FA",fontWeight:700}}>🛒 {job.buyerName}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sparkline ────────────────────────────────────────────────────────────────
function Sparkline({data,color="#3DD68C",height=56}) {
  const W=300,max=Math.max(...data),min=Math.min(...data),range=max-min||1;
  const pts=data.map((v,i)=>{const x=(i/(data.length-1))*(W-20)+10;const y=height-10-((v-min)/range)*(height-20);return `${x},${y}`;});
  const last=pts[pts.length-1];
  return (
    <svg viewBox={`0 0 ${W} ${height}`} style={{width:"100%"}}>
      <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.28"/><stop offset="100%" stopColor={color} stopOpacity="0.01"/></linearGradient></defs>
      <path d={`M ${pts[0]} ${pts.slice(1).map(p=>`L ${p}`).join(" ")} L ${last.split(",")[0]},${height-10} L 10,${height-10} Z`} fill="url(#sg)"/>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
      <circle cx={last.split(",")[0]} cy={last.split(",")[1]} r="4" fill={color}/>
    </svg>
  );
}

// ─── Translations ─────────────────────────────────────────────────────────────
const T = {
  en: {
    appName:"HarvestSync",tagline:"Direct Farm-to-Buyer Trade",login:"Login",signup:"Sign Up",email:"Email",password:"Password",fullName:"Full Name",phone:"Phone Number",confirmPass:"Confirm Password",selectRole:"Select Your Role",alreadyHave:"Already have an account?",noAccount:"Don't have an account?",loginBtn:"Login",signupBtn:"Create Account",logoutBtn:"Logout",welcomeBack:"Welcome back",createAcc:"Create your account",passNoMatch:"Passwords do not match!",fillAll:"Please fill all fields!",emailExists:"Email already registered!",invalidLogin:"Invalid email or password!",farmer:"Farmer",buyer:"Buyer",transport:"Transport Provider",storage:"Storage Provider",
    dashboard:"Dashboard",myCrops:"My Crops",bookingRequests:"Booking Requests",harvestTiming:"Harvest AI",logistics:"Logistics",browsecrops:"Browse Crops",myOrders:"My Orders",myBids:"My Bids",availableJobs:"Available Jobs",myRoutes:"My Routes",myCapacity:"My Capacity",reservations:"Reservations",
    addCrop:"Add Crop",cropName:"Crop Name",quantity:"Quantity (kg)",plantDate:"Planting Date",expectedHarvest:"Expected Harvest",location:"Location",addCropBtn:"List Crop",cancel:"Cancel",price:"Price (Rs/kg)",available:"Available",booked:"Booked",harvested:"Harvested",accept:"Accept",reject:"Reject",pending:"Pending",confirmed:"Confirmed",rejected:"Rejected",
    fairDeal:"Fair Deal",belowMarket:"Below Market",aboveMarket:"Above Market",
    optimalHarvest:"AI Harvest Prediction",weatherForecast:"Weather Forecast",recommendedDays:"Recommended Days",
    bookCrop:"Book Crop",enterQty:"Quantity (kg)",enterPrice:"Your Price (Rs/kg)",enterPickup:"Pickup Date",submitBid:"Submit Request",bookingSubmitted:"Booking request submitted!",confirmBooking:"Booking Confirmed!",confirmMsg:"You and the buyer are now in a direct digital agreement.",
    kg:"kg",days:"days",noOffers:"No booking requests yet.",noCrops:"No crops listed yet.",cropAdded:"Crop listed successfully!",storageNearby:"Nearby Cold Storage",
    distance:"Distance",distance2:"Distance",estTime:"Est. Time",fuelEst:"Fuel Est.",acceptJob:"Accept Job",jobAccepted:"Job accepted!",totalStorage:"Total Storage",occupiedStorage:"Occupied",freeStorage:"Available",addStorage:"Add Storage",storageName:"Storage Name",totalCap:"Total Capacity (tons)",costPerDayLbl:"Cost per day (Rs/ton)",addStorageBtn:"Add Facility",viewCalendar:"View Calendar",
    noJobs:"No jobs available.",noReservations:"No reservations yet.",competingBids:"bids",bidders:"Bidders",
    priceTransparency:"Price Transparency",liveMarketPrices:"Live Market Prices",wholesaleRate:"Wholesale",retailRate:"Retail",mspInfo:"MSP",highestBid:"Highest Today",lowestBid:"Lowest Today",avgTrade:"Avg Price",totalTrades:"Total Trades",excellent:"Excellent",good:"Good",average:"Average",poor:"Poor",
    routeMap:"Route Map",close:"Close",previewRoute:"Preview Route",viewRoute:"View Route",
    signinContinue:"Sign in to continue",joinThousands:"Join thousands of farmers & buyers",demoAccounts:"Demo accounts",
    portfolio:"Portfolio Value",commission:"Commission",openJobs:"Open Jobs",myJobs:"My Jobs",routes:"Routes",thisWeek:"This Week",tonsAvailable:"tons available",storageAdded:"Storage added!",marketLabel:"Market",selectCrop:"Select crop",
    savingVsRetail:"Save",aboveMSP:"✅ Above MSP — Fair for the farmer",belowMSP:"⚠️ Below MSP — Farmer may reject",directTradeMsg:"Direct Trade — Farmer makes final decision.",digitalAgreement:"Digital Agreement Created",transportNotified:"Transport providers notified",coldStorageAvail:"Cold storage options available",priceRecorded:"Price recorded on ledger",
    thirtyDaysAgo:"30 days ago",todayPrice:"Today",directTrade:"Direct Trade — No Middlemen",directTradeSaving:"Direct trade removes the wholesale middleman.",yourRateVsMSP:"Your rate",bestDays:"Best Days",goodDays:"Good Days",avoid:"Avoid",
    tons:"tons",duration:"Duration",revenue:"Revenue",removeReservation:"Remove",addNewReservation:"Add Reservation",newReservation:"New Reservation",cropType:"Crop Type",select:"Select",farmerName:"Farmer Name",name:"Name",qtyTons:"Qty (tons)",max:"Max",durationDays:"Duration (days)",estRevenueLabel:"Est. Revenue",
    dayAbbr:["Su","Mo","Tu","We","Th","Fr","Sa"],monthNames:["January","February","March","April","May","June","July","August","September","October","November","December"],today:"TODAY",
    aiPredTitle:"🤖 AI Harvest Prediction",aiPredSubtitle:"Predicted from crop planting date & growth data",noCropToPred:"Add a crop with a planting date to see AI harvest prediction",selectCropPred:"Select crop to predict:",harvestWindow:"Predicted Harvest Window",optimalPeriod:"Optimal Harvest Period",earliest:"Earliest",latest:"Latest",daysAway:"days from today",marketPeakYes:"✅ Market Peak Season — Best prices expected!",marketPeakNo:"ℹ️ Off-peak season — Consider cold storage for better prices",harvestScore:"Harvest Score",qualityTip:"Farmer Tip",growthProgress:"Growth Progress",currentStage:"Current Stage",
    cropNames:{Tomatoes:"Tomatoes",Onions:"Onions",Wheat:"Wheat",Rice:"Rice"},
    availableCrops:"Available Crops",noBids:"No bids placed yet.",seePricesBeforeBid:"See market rates before you bid →",tomatoMSPInfo:"MSP Rs12 · Wholesale Rs16 · Retail Rs28",fairnessScore:"Fairness Score",priceHistory:"30-Day Price History",middlemanCut:"Your saving vs retail",yourRate:"Your Rate",bookingRequests2:"Booking Requests",noBookings:"No booking requests yet.",cropDetails:"Crop Details",marketBenchmark:"Market Benchmark",
  },
  hi: {
    appName:"हार्वेस्टसिंक",tagline:"सीधा किसान-से-खरीदार व्यापार",login:"लॉगिन",signup:"साइन अप",email:"ईमेल",password:"पासवर्ड",fullName:"पूरा नाम",phone:"फोन नंबर",confirmPass:"पासवर्ड पुष्टि",selectRole:"भूमिका चुनें",alreadyHave:"पहले से खाता है?",noAccount:"खाता नहीं है?",loginBtn:"लॉगिन",signupBtn:"खाता बनाएं",logoutBtn:"लॉगआउट",welcomeBack:"वापस स्वागत है",createAcc:"खाता बनाएं",passNoMatch:"पासवर्ड मेल नहीं खाते!",fillAll:"सभी फील्ड भरें!",emailExists:"ईमेल पहले से पंजीकृत!",invalidLogin:"अमान्य ईमेल या पासवर्ड!",farmer:"किसान",buyer:"खरीदार",transport:"परिवहन प्रदाता",storage:"भंडारण प्रदाता",
    dashboard:"डैशबोर्ड",myCrops:"मेरी फसलें",bookingRequests:"बुकिंग अनुरोध",harvestTiming:"कटाई AI",logistics:"लॉजिस्टिक्स",browsecrops:"फसलें ब्राउज़ करें",myOrders:"मेरे ऑर्डर",myBids:"मेरी बोलियां",availableJobs:"उपलब्ध काम",myRoutes:"मेरे रूट",myCapacity:"मेरी क्षमता",reservations:"आरक्षण",
    addCrop:"फसल जोड़ें",cropName:"फसल नाम",quantity:"मात्रा (किग्रा)",plantDate:"बुआई तारीख",expectedHarvest:"अपेक्षित कटाई",location:"स्थान",addCropBtn:"फसल सूचीबद्ध करें",cancel:"रद्द करें",price:"मूल्य (Rs/किग्रा)",available:"उपलब्ध",booked:"बुक्ड",harvested:"कटाई हुई",accept:"स्वीकार",reject:"अस्वीकार",pending:"लंबित",confirmed:"पुष्टि",rejected:"अस्वीकृत",
    fairDeal:"उचित सौदा",belowMarket:"बाजार से कम",aboveMarket:"बाजार से अधिक",
    optimalHarvest:"AI कटाई भविष्यवाणी",weatherForecast:"मौसम पूर्वानुमान",recommendedDays:"अनुशंसित दिन",
    bookCrop:"फसल बुक करें",enterQty:"मात्रा (किग्रा)",enterPrice:"मूल्य (Rs/किग्रा)",enterPickup:"पिकअप तारीख",submitBid:"अनुरोध भेजें",bookingSubmitted:"बुकिंग भेजी गई!",confirmBooking:"बुकिंग पुष्टि!",confirmMsg:"आप और खरीदार अब डिजिटल समझौते में हैं।",
    kg:"किग्रा",days:"दिन",noOffers:"कोई बुकिंग नहीं।",noCrops:"कोई फसल नहीं।",cropAdded:"फसल सूचीबद्ध!",storageNearby:"पास का भंडारण",
    distance:"दूरी",distance2:"दूरी",estTime:"अनुमानित समय",fuelEst:"ईंधन",acceptJob:"काम स्वीकार करें",jobAccepted:"काम स्वीकार किया!",totalStorage:"कुल भंडारण",occupiedStorage:"भरा हुआ",freeStorage:"उपलब्ध",addStorage:"भंडारण जोड़ें",storageName:"भंडारण नाम",totalCap:"कुल क्षमता (टन)",costPerDayLbl:"प्रति दिन लागत",addStorageBtn:"सुविधा जोड़ें",viewCalendar:"कैलेंडर देखें",
    noJobs:"कोई काम नहीं।",noReservations:"कोई आरक्षण नहीं।",competingBids:"बोलियां",bidders:"बोलीदाता",
    priceTransparency:"मूल्य पारदर्शिता",liveMarketPrices:"लाइव बाजार मूल्य",wholesaleRate:"थोक दर",retailRate:"खुदरा दर",mspInfo:"MSP",highestBid:"आज की सर्वोच्च",lowestBid:"आज की सबसे कम",avgTrade:"औसत मूल्य",totalTrades:"कुल व्यापार",excellent:"उत्कृष्ट",good:"अच्छा",average:"औसत",poor:"खराब",
    routeMap:"मार्ग नक्शा",close:"बंद",previewRoute:"रूट पूर्वावलोकन",viewRoute:"रूट देखें",
    signinContinue:"साइन इन करें",joinThousands:"हजारों किसानों से जुड़ें",demoAccounts:"डेमो खाते",
    portfolio:"पोर्टफोलियो मूल्य",commission:"कमीशन",openJobs:"खुले काम",myJobs:"मेरे काम",routes:"रूट",thisWeek:"इस सप्ताह",tonsAvailable:"टन उपलब्ध",storageAdded:"भंडारण जोड़ा!",marketLabel:"बाजार",selectCrop:"फसल चुनें",
    savingVsRetail:"बचत",aboveMSP:"✅ MSP से अधिक — उचित",belowMSP:"⚠️ MSP से कम — किसान अस्वीकार कर सकता है",directTradeMsg:"सीधा व्यापार — किसान तय करता है।",digitalAgreement:"डिजिटल समझौता बना",transportNotified:"परिवहन को सूचित किया",coldStorageAvail:"कोल्ड स्टोरेज उपलब्ध",priceRecorded:"मूल्य दर्ज किया",
    thirtyDaysAgo:"30 दिन पहले",todayPrice:"आज",directTrade:"सीधा व्यापार — कोई बिचौलिया नहीं",directTradeSaving:"सीधा व्यापार बिचौलिए को हटाता है।",yourRateVsMSP:"आपकी दर",bestDays:"सर्वोत्तम दिन",goodDays:"अच्छे दिन",avoid:"बचें",
    tons:"टन",duration:"अवधि",revenue:"राजस्व",removeReservation:"हटाएं",addNewReservation:"आरक्षण जोड़ें",newReservation:"नया आरक्षण",cropType:"फसल प्रकार",select:"चुनें",farmerName:"किसान नाम",name:"नाम",qtyTons:"मात्रा (टन)",max:"अधिकतम",durationDays:"अवधि (दिन)",estRevenueLabel:"अनुमानित राजस्व",
    dayAbbr:["रवि","सोम","मंगल","बुध","गुरु","शुक्र","शनि"],monthNames:["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"],today:"आज",
    aiPredTitle:"🤖 AI कटाई भविष्यवाणी",aiPredSubtitle:"बुआई तारीख और वृद्धि डेटा से भविष्यवाणी",noCropToPred:"AI भविष्यवाणी के लिए बुआई तारीख के साथ फसल जोड़ें",selectCropPred:"फसल चुनें:",harvestWindow:"अनुमानित कटाई विंडो",optimalPeriod:"सर्वोत्तम कटाई अवधि",earliest:"सबसे पहले",latest:"सबसे देर",daysAway:"आज से दिन",marketPeakYes:"✅ बाजार शिखर सत्र — सर्वोत्तम मूल्य!",marketPeakNo:"ℹ️ ऑफ-पीक — भंडारण पर विचार करें",harvestScore:"कटाई स्कोर",qualityTip:"किसान सुझाव",growthProgress:"वृद्धि प्रगति",currentStage:"वर्तमान चरण",
    cropNames:{Tomatoes:"टमाटर",Onions:"प्याज",Wheat:"गेहूं",Rice:"धान"},
    availableCrops:"उपलब्ध फसलें",noBids:"कोई बोली नहीं।",seePricesBeforeBid:"बोली से पहले दरें देखें →",tomatoMSPInfo:"MSP Rs12 · थोक Rs16 · खुदरा Rs28",fairnessScore:"निष्पक्षता स्कोर",priceHistory:"30-दिन मूल्य इतिहास",middlemanCut:"आपकी बचत",yourRate:"आपकी दर",bookingRequests2:"बुकिंग अनुरोध",noBookings:"कोई बुकिंग नहीं।",cropDetails:"फसल विवरण",marketBenchmark:"बाजार बेंचमार्क",
  },
  te: {
    appName:"హార్వెస్ట్సింక్",tagline:"నేరుగా రైతు-కొనుగోలుదారు వ్యాపారం",login:"లాగిన్",signup:"సైన్ అప్",email:"ఇమెయిల్",password:"పాస్వర్డ్",fullName:"పూర్తి పేరు",phone:"ఫోన్ నంబర్",confirmPass:"పాస్వర్డ్ నిర్ధారించు",selectRole:"పాత్రను ఎంచుకోండి",alreadyHave:"ఖాతా ఉందా?",noAccount:"ఖాతా లేదా?",loginBtn:"లాగిన్",signupBtn:"ఖాతా సృష్టించు",logoutBtn:"లాగౌట్",welcomeBack:"తిరిగి స్వాగతం",createAcc:"ఖాతా సృష్టించండి",passNoMatch:"పాస్వర్డ్లు సరిపోలలేదు!",fillAll:"అన్ని ఫీల్డ్లు పూరించండి!",emailExists:"ఇమెయిల్ ఇప్పటికే నమోదైంది!",invalidLogin:"తప్పు ఇమెయిల్ లేదా పాస్వర్డ్!",farmer:"రైతు",buyer:"కొనుగోలుదారు",transport:"రవాణా సేవకుడు",storage:"నిల్వ సేవకుడు",
    dashboard:"డాష్బోర్డ్",myCrops:"నా పంటలు",bookingRequests:"బుకింగ్ అభ్యర్థనలు",harvestTiming:"కోత AI",logistics:"లాజిస్టిక్స్",browsecrops:"పంటలు చూడండి",myOrders:"నా ఆర్డర్లు",myBids:"నా బిడ్లు",availableJobs:"అందుబాటులో పనులు",myRoutes:"నా మార్గాలు",myCapacity:"నా సామర్థ్యం",reservations:"రిజర్వేషన్లు",
    addCrop:"పంట జోడించు",cropName:"పంట పేరు",quantity:"పరిమాణం (కిలో)",plantDate:"నాట్టు తేదీ",expectedHarvest:"ఆశించిన కోత",location:"స్థానం",addCropBtn:"పంట జాబితా",cancel:"రద్దు",price:"ధర (Rs/కిలో)",available:"అందుబాటులో",booked:"బుక్ చేయబడింది",harvested:"కోత పూర్తి",accept:"అంగీకరించు",reject:"తిరస్కరించు",pending:"పెండింగ్",confirmed:"నిర్ధారించబడింది",rejected:"తిరస్కరించబడింది",
    fairDeal:"న్యాయమైన ఒప్పందం",belowMarket:"మార్కెట్ కంటే తక్కువ",aboveMarket:"మార్కెట్ కంటే ఎక్కువ",
    optimalHarvest:"AI కోత అంచనా",weatherForecast:"వాతావరణ సూచన",recommendedDays:"సిఫార్సు రోజులు",
    bookCrop:"పంట బుక్ చేయండి",enterQty:"పరిమాణం (కిలో)",enterPrice:"మీ ధర (Rs/కిలో)",enterPickup:"పికప్ తేదీ",submitBid:"అభ్యర్థన పంపండి",bookingSubmitted:"బుకింగ్ పంపబడింది!",confirmBooking:"బుకింగ్ నిర్ధారించబడింది!",confirmMsg:"మీరు మరియు కొనుగోలుదారు ఇప్పుడు నేరుగా ఒప్పందంలో ఉన్నారు.",
    kg:"కిలో",days:"రోజులు",noOffers:"బుకింగ్ లేవు.",noCrops:"పంటలు లేవు.",cropAdded:"పంట జాబితా చేయబడింది!",storageNearby:"సమీప నిల్వ",
    distance:"దూరం",distance2:"దూరం",estTime:"అంచనా సమయం",fuelEst:"ఇంధనం",acceptJob:"పని అంగీకరించు",jobAccepted:"పని అంగీకరించబడింది!",totalStorage:"మొత్తం నిల్వ",occupiedStorage:"వినియోగించబడింది",freeStorage:"అందుబాటులో",addStorage:"నిల్వ జోడించు",storageName:"నిల్వ పేరు",totalCap:"మొత్తం సామర్థ్యం (టన్నులు)",costPerDayLbl:"రోజుకు ధర (Rs/టన్ను)",addStorageBtn:"సదుపాయం జోడించు",viewCalendar:"క్యాలెండర్ చూడండి",
    noJobs:"పనులు లేవు.",noReservations:"రిజర్వేషన్లు లేవు.",competingBids:"బిడ్లు",bidders:"బిడ్దారులు",
    priceTransparency:"ధర పారదర్శకత",liveMarketPrices:"లైవ్ మార్కెట్ ధరలు",wholesaleRate:"టోకు ధర",retailRate:"చిల్లర ధర",mspInfo:"MSP",highestBid:"నేటి అత్యధిక",lowestBid:"నేటి అత్యల్ప",avgTrade:"సగటు ధర",totalTrades:"మొత్తం వ్యాపారాలు",excellent:"అద్భుతం",good:"మంచిది",average:"సగటు",poor:"పేలవం",
    routeMap:"మార్గ నక్షత్ర",close:"మూసివేయి",previewRoute:"మార్గ పూర్వావలోకనం",viewRoute:"మార్గం చూడండి",
    signinContinue:"సైన్ ఇన్ చేయండి",joinThousands:"వేలాది రైతులతో చేరండి",demoAccounts:"డెమో ఖాతాలు",
    portfolio:"పోర్ట్‌ఫోలియో విలువ",commission:"కమిషన్",openJobs:"తెరచిన పనులు",myJobs:"నా పనులు",routes:"మార్గాలు",thisWeek:"ఈ వారం",tonsAvailable:"టన్నులు అందుబాటులో",storageAdded:"నిల్వ జోడించబడింది!",marketLabel:"మార్కెట్",selectCrop:"పంట ఎంచుకోండి",
    savingVsRetail:"పొదుపు",aboveMSP:"✅ MSP కంటే ఎక్కువ — న్యాయమైనది",belowMSP:"⚠️ MSP కంటే తక్కువ — రైతు తిరస్కరించవచ్చు",directTradeMsg:"నేరుగా వ్యాపారం — రైతు నిర్ణయిస్తాడు.",digitalAgreement:"డిజిటల్ ఒప్పందం సృష్టించబడింది",transportNotified:"రవాణాకు తెలియజేయబడింది",coldStorageAvail:"కోల్డ్ స్టోరేజ్ అందుబాటులో",priceRecorded:"ధర నమోదు చేయబడింది",
    thirtyDaysAgo:"30 రోజుల క్రితం",todayPrice:"నేడు",directTrade:"నేరుగా వ్యాపారం — దళారీలు లేరు",directTradeSaving:"నేరుగా వ్యాపారం దళారిని తొలగిస్తుంది.",yourRateVsMSP:"మీ ధర",bestDays:"అత్యుత్తమ రోజులు",goodDays:"మంచి రోజులు",avoid:"నివారించండి",
    tons:"టన్నులు",duration:"వ్యవధి",revenue:"రాబడి",removeReservation:"తొలగించు",addNewReservation:"రిజర్వేషన్ జోడించు",newReservation:"కొత్త రిజర్వేషన్",cropType:"పంట రకం",select:"ఎంచుకోండి",farmerName:"రైతు పేరు",name:"పేరు",qtyTons:"పరిమాణం (టన్నులు)",max:"గరిష్ట",durationDays:"వ్యవధి (రోజులు)",estRevenueLabel:"అంచనా రాబడి",
    dayAbbr:["ఆది","సోమ","మంగ","బుధ","గురు","శుక్ర","శని"],monthNames:["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జూలై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"],today:"నేడు",
    aiPredTitle:"🤖 AI కోత అంచనా",aiPredSubtitle:"నాట్టు తేదీ మరియు వృద్ధి డేటా ఆధారంగా అంచనా",noCropToPred:"AI అంచనా కోసం నాట్టు తేదీతో పంటను జోడించండి",selectCropPred:"పంట ఎంచుకోండి:",harvestWindow:"అంచనా కోత విండో",optimalPeriod:"అత్యుత్తమ కోత కాలం",earliest:"వీలైనంత త్వరగా",latest:"వీలైనంత ఆలస్యంగా",daysAway:"నేటి నుండి రోజులు",marketPeakYes:"✅ మార్కెట్ పీక్ సీజన్ — అత్యుత్తమ ధరలు!",marketPeakNo:"ℹ️ ఆఫ్-పీక్ — నిల్వను పరిశీలించండి",harvestScore:"కోత స్కోర్",qualityTip:"రైతు సూచన",growthProgress:"వృద్ధి పురోగతి",currentStage:"ప్రస్తుత దశ",
    cropNames:{Tomatoes:"టమాటాలు",Onions:"ఉల్లిపాయలు",Wheat:"గోధుమ",Rice:"వరి"},
    availableCrops:"అందుబాటులో పంటలు",noBids:"బిడ్లు లేవు.",seePricesBeforeBid:"బిడ్ వేయడానికి ముందు ధరలు చూడండి →",tomatoMSPInfo:"MSP Rs12 · టోకు Rs16 · చిల్లర Rs28",fairnessScore:"న్యాయత స్కోర్",priceHistory:"30-రోజుల ధర చరిత్ర",middlemanCut:"మీ పొదుపు",yourRate:"మీ ధర",bookingRequests2:"బుకింగ్ అభ్యర్థనలు",noBookings:"బుకింగ్ అభ్యర్థనలు లేవు.",cropDetails:"పంట వివరాలు",marketBenchmark:"మార్కెట్ బెంచ్మార్క్",
  },
};

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_USERS=[{id:"u1",name:"Ramesh Patel",email:"ramesh@farm.com",password:"farm123",phone:"9876543210",role:"farmer"},{id:"u2",name:"Arun Traders",email:"arun@buy.com",password:"buy123",phone:"9876543211",role:"buyer"},{id:"u3",name:"SpeedMove Logistics",email:"speed@trans.com",password:"trans123",phone:"9876543212",role:"transport"},{id:"u4",name:"CoolStore Ltd",email:"cool@store.com",password:"store123",phone:"9876543213",role:"storage"}];
const MARKET_PRICES={Tomatoes:{msp:12,wholesale:16,retail:28,min:10,max:30,trades:142,history:[14,13,15,17,19,18,20,21,19,17,16,18,20,22,21,19,18,17,16,15,14,16,18,20,21,20,19,18,17,16]},Onions:{msp:8,wholesale:12,retail:22,min:7,max:25,trades:98,history:[10,11,12,13,14,13,12,11,10,12,13,14,15,14,13,12,11,10,11,12,13,14,15,14,13,12,11,10,11,12]},Wheat:{msp:20,wholesale:22,retail:32,min:18,max:35,trades:214,history:[20,21,22,23,22,21,20,22,23,24,23,22,21,20,21,22,23,24,23,22,21,20,21,22,23,24,23,22,21,20]},Rice:{msp:18,wholesale:21,retail:30,min:16,max:33,trades:176,history:[18,19,20,21,22,21,20,19,18,20,21,22,21,20,19,18,19,20,21,22,21,20,19,18,19,20,21,22,21,20]}};
const CROPS_SEED=[{id:1,name:"Tomatoes",qty:500,plantDate:"2025-01-10",harvestDate:"2025-03-15",location:"Nashik, MH",price:18,status:"available",farmerId:"u1",farmerName:"Ramesh Patel"},{id:2,name:"Onions",qty:800,plantDate:"2024-12-01",harvestDate:"2025-03-20",location:"Pune, MH",price:14,status:"available",farmerId:"u1",farmerName:"Ramesh Patel"},{id:3,name:"Wheat",qty:1200,plantDate:"2024-11-15",harvestDate:"2025-04-10",location:"Nagpur, MH",price:22,status:"booked",farmerId:"u1",farmerName:"Ramesh Patel"}];
const BOOKINGS_SEED=[{id:1,cropId:1,buyerName:"Fresh Mart Co.",price:19,qty:200,pickupDate:"2025-03-16",status:"pending",buyerId:"b-ext1"},{id:2,cropId:1,buyerName:"City Exports",price:21,qty:300,pickupDate:"2025-03-15",status:"pending",buyerId:"b-ext2"},{id:3,cropId:2,buyerName:"VegHub Ltd.",price:15,qty:400,pickupDate:"2025-03-21",status:"pending",buyerId:"b-ext3"}];
const STORAGE_SEED=[{id:1,name:"Nashik Cold Hub",location:"Nashik",totalCap:500,available:200,costPerDay:8,ownerId:"u4"},{id:2,name:"Pune FrostStore",location:"Pune",totalCap:300,available:120,costPerDay:10,ownerId:"u4"},{id:3,name:"AgriCool Nagpur",location:"Nagpur",totalCap:400,available:350,costPerDay:7,ownerId:"u4"}];
const TRANSPORT_SEED=[{id:1,source:"booking",pickupFrom:"Nashik, MH",deliverTo:"Mumbai Market",crop:"Tomatoes",qty:500,date:"2025-03-15",farmerName:"Ramesh Patel",buyerName:"Fresh Mart Co.",status:"open"},{id:2,source:"booking",pickupFrom:"Pune, MH",deliverTo:"Hyderabad Market",crop:"Onions",qty:800,date:"2025-03-20",farmerName:"Ramesh Patel",buyerName:"VegHub Ltd.",status:"open"},{id:3,source:"booking",pickupFrom:"Nagpur, MH",deliverTo:"Delhi Market",crop:"Wheat",qty:1200,date:"2025-04-05",farmerName:"Ramesh Patel",buyerName:"City Exports",status:"open"}];
const WEATHER=[{day:"Mon",icon:"☀️",temp:28,rain:0},{day:"Tue",icon:"⛅",temp:26,rain:10},{day:"Wed",icon:"🌧️",temp:22,rain:70},{day:"Thu",icon:"🌧️",temp:21,rain:80},{day:"Fri",icon:"⛅",temp:25,rain:20},{day:"Sat",icon:"☀️",temp:29,rain:0},{day:"Sun",icon:"☀️",temp:30,rain:0}];

// ─── Crop emoji helper ────────────────────────────────────────────────────────
const cropBg=(name)=>{ const c=CROP_DATA[name]?.color||"#3DD68C"; return c==="#E05252"?"rgba(239,68,68,0.12)":c==="#A78BFA"?"rgba(167,139,250,0.12)":c==="#F5A623"?"rgba(245,158,11,0.12)":"rgba(61,214,140,0.1)"; };

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function HarvestSync() {
  const [lang,setLang]=useState("en");
  const [authMode,setAuthMode]=useState("login");
  const [user,setUser]=useState(null);
  const [users,setUsers]=useState(SEED_USERS);
  const [form,setForm]=useState({name:"",email:"",phone:"",password:"",confirm:"",role:"farmer"});
  const [authError,setAuthError]=useState("");
  const [activeTab,setActiveTab]=useState("dashboard");
  const [crops,setCrops]=useState(CROPS_SEED);
  const [bookings,setBookings]=useState(BOOKINGS_SEED);
  const [myStorage,setMyStorage]=useState(STORAGE_SEED);
  const [transport,setTransport]=useState(TRANSPORT_SEED);
  // myBids derived from bookings
  const [toast,setToast]=useState(null);
  const [modal,setModal]=useState(null);
  const [mapJob,setMapJob]=useState(null);
  const [bidForm,setBidForm]=useState({qty:"",price:"",pickup:""});
  const [newCrop,setNewCrop]=useState({name:"",qty:"",plantDate:"",harvestDate:"",location:"",price:""});
  const [showAddCrop,setShowAddCrop]=useState(false);
  const [showAddStorage,setShowAddStorage]=useState(false);
  const [newStorage,setNewStorage]=useState({name:"",totalCap:"",costPerDay:""});
  const [selPredCrop,setSelPredCrop]=useState(null);
  const [selPriceCrop,setSelPriceCrop]=useState("Tomatoes");
  const [selectedRole,setSelectedRole]=useState(null);
  const [cropImageData,setCropImageData]=useState(null);
  const [imageAnalysis,setImageAnalysis]=useState(null);
  const [imageAnalyzing,setImageAnalyzing]=useState(false);
  const [storageRequests,setStorageRequests]=useState([]);
  const [transportRequests,setTransportRequests]=useState([]);
  const [deliveredBookings,setDeliveredBookings]=useState(new Set());
  const [storageBookingForm,setStorageBookingForm]=useState({});
  const [expandedStorage,setExpandedStorage]=useState(null);

  const t = T[lang] || T.en;

  const handleImageUpload=(e)=>{
    const file=e.target.files[0];
    if(!file) return;
    const mediaType=file.type||"image/jpeg";
    const reader=new FileReader();
    reader.onload=(ev)=>{
      const base64=ev.target.result.split(",")[1];
      setCropImageData({base64,preview:ev.target.result,name:file.name,mediaType});
      setImageAnalysis(null);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage=async()=>{
    if(!cropImageData) return;
    setImageAnalyzing(true);
    setImageAnalysis(null);
    try {
      const resp=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:cropImageData.mediaType||"image/jpeg",data:cropImageData.base64}},
            {type:"text",text:`You are an expert agricultural AI. Analyze this crop image and determine its exact growth stage. Respond ONLY with a JSON object, no markdown fences, no extra text:
{"cropName":"detected crop name","stageType":"Growing Stage OR Normal Stage","growthStage":"one of: Seedling / Vegetative / Flowering / Fruiting / Maturing / Ready to Harvest","stageEmoji":"single emoji","healthStatus":"Excellent or Good or Fair or Poor","healthColor":"#4ade80 or #86efac or #f59e0b or #ef4444","daysToHarvest":number,"harvestReady":true or false,"confidence":0-100,"observations":["obs1","obs2","obs3"],"recommendation":"one clear action now","harvestDate":"e.g. 15 Mar 2025 or Ready Now","stageDescription":"1-sentence description of what Growing Stage or Normal Stage means for this crop right now"}

IMPORTANT: stageType must be exactly "Growing Stage" if the crop is still developing/maturing, or "Normal Stage" if the crop is at or near maturity and ready to harvest soon.`}
          ]}]
        })
      });
      const data=await resp.json();
      const raw=data.content?.[0]?.text||"{}";
      const clean=raw.replace(/```json|```/g,"").trim();
      setImageAnalysis(JSON.parse(clean));
    } catch(err) {
      setImageAnalysis({error:true,message:"Analysis failed. Please try again."});
    }
    setImageAnalyzing(false);
  };


  const showToast=(msg,type="success")=>{setToast({msg,type});setTimeout(()=>setToast(null),3200);};

  const handleLogin=()=>{setAuthError("");const f=users.find(u=>u.email===form.email&&u.password===form.password);if(!f){setAuthError(t.invalidLogin);return;}setUser(f);setActiveTab("dashboard");};
  const handleSignup=()=>{setAuthError("");if(!form.name||!form.email||!form.password||!form.confirm){setAuthError(t.fillAll);return;}if(form.password!==form.confirm){setAuthError(t.passNoMatch);return;}if(users.find(u=>u.email===form.email)){setAuthError(t.emailExists);return;}const nu={id:`u${Date.now()}`,name:form.name,email:form.email,password:form.password,phone:form.phone,role:form.role};setUsers(p=>[...p,nu]);setUser(nu);setActiveTab("dashboard");};
  const handleLogout=()=>{setUser(null);setForm({name:"",email:"",phone:"",password:"",confirm:"",role:"farmer"});setAuthError("");setAuthMode("login");};
  const priceCompare=(price,market)=>{const d=((price-market)/market*100).toFixed(0);if(Math.abs(d)<=5)return{label:t.fairDeal,color:"#3DD68C"};if(d<-5)return{label:`${t.belowMarket} (${Math.abs(d)}%)`,color:"#F5A623"};return{label:`${t.aboveMarket} (+${d}%)`,color:"#60A5FA"};};
  const handleAcceptBooking=(bid,cropId)=>{
    const acceptedBid=bookings.find(b=>b.id===bid);
    const crop=crops.find(c=>c.id===cropId);
    setBookings(p=>p.map(b=>({...b,status:b.id===bid?"confirmed":(b.cropId===cropId&&b.status==="pending"?"not_selected":b.status)})));
    setCrops(p=>p.map(c=>c.id===cropId?{...c,status:"booked"}:c));
    if(acceptedBid&&crop){
      // Pick nearest market city based on crop's region for realistic distance
      const regionMarket={"MH":"Mumbai Market","TS":"Hyderabad Market","AP":"Hyderabad Market","UP":"Delhi Market","PB":"Delhi Market","RJ":"Delhi Market","GJ":"Ahmedabad, GJ","TN":"Chennai Market","KA":"Bangalore Market","WB":"Kolkata Market"};
      const stateCode=(crop.location||"").match(/,\s*([A-Z]{2})$/)?.[1]||"";
      const deliverCity=regionMarket[stateCode]||"Mumbai Market";
      const newJob={id:Date.now(),source:"booking",bookingId:bid,cropId,crop:crop.name,qty:acceptedBid.qty,pickupFrom:crop.location,deliverTo:deliverCity,farmerName:crop.farmerName,buyerName:acceptedBid.buyerName,date:acceptedBid.pickupDate,status:"open"};
      setTransport(p=>[...p,newJob]);
    }
    setModal({type:"confirmed"});
  };
  const handleRejectBooking=(id)=>setBookings(p=>p.map(b=>b.id===id?{...b,status:"rejected"}:b));
  const handleSubmitBid=(cropId)=>{if(!bidForm.qty||!bidForm.price||!bidForm.pickup)return;const crop=crops.find(c=>c.id===cropId);const nb={id:Date.now(),cropId,buyerName:user?.name||"You",price:Number(bidForm.price),qty:Number(bidForm.qty),pickupDate:bidForm.pickup,status:"pending",buyerId:user?.id||"me",cropName:crop?.name};setBookings(p=>[...p,nb]);setBidForm({qty:"",price:"",pickup:""});setModal(null);showToast(t.bookingSubmitted);setActiveTab("orders");};
  const handleAddCrop=()=>{if(!newCrop.name||!newCrop.qty||!newCrop.price)return;const mp=MARKET_PRICES[newCrop.name];setCrops(p=>[...p,{id:Date.now(),name:newCrop.name,qty:Number(newCrop.qty),plantDate:newCrop.plantDate,harvestDate:newCrop.harvestDate,location:newCrop.location,price:Number(newCrop.price),marketPrice:mp?mp.wholesale:Number(newCrop.price)*1.05,status:"available",farmerId:user?.id,farmerName:user?.name}]);setNewCrop({name:"",qty:"",plantDate:"",harvestDate:"",location:"",price:""});setShowAddCrop(false);showToast(t.cropAdded);};
  const handleAddStorage=()=>{if(!newStorage.name||!newStorage.totalCap)return;setMyStorage(p=>[...p,{id:Date.now(),name:newStorage.name,location:newStorage.location||user?.location||"My Location",totalCap:Number(newStorage.totalCap),available:Number(newStorage.totalCap),costPerDay:Number(newStorage.costPerDay)||8,ownerId:user?.id}]);setNewStorage({name:"",totalCap:"",costPerDay:"",location:""});setShowAddStorage(false);showToast(t.storageAdded);};
  const handleAcceptJob=(id)=>{setTransport(p=>p.map(j=>j.id===id?{...j,status:"accepted"}:j));showToast(t.jobAccepted);};
  const handleStorageRequest=(storageId)=>{
    const form=storageBookingForm[storageId]||{};
    if(!form.tons||!form.cropType||!form.fromDate||!form.toDate) return;
    const st=myStorage.find(s=>s.id===storageId);
    const req={id:Date.now(),storageId,storageName:st?.name||"Storage",farmerName:user?.name,farmerId:user?.id,tons:Number(form.tons),cropType:form.cropType,fromDate:form.fromDate,toDate:form.toDate,status:"pending",costPerDay:st?.costPerDay||8,createdAt:new Date().toLocaleDateString()};
    setStorageRequests(p=>[...p,req]);
    setStorageBookingForm(p=>({...p,[storageId]:{}}));
    setExpandedStorage(null);
    showToast("Storage request sent!");
  };
  const handleAcceptStorageReq=(id)=>{
    setStorageRequests(p=>p.map(r=>{
      if(r.id!==id) return r;
      // Auto-create transport request for the transporter
      const tr={
        id:Date.now(),
        storageReqId:id,
        farmerName:r.farmerName,
        farmerId:r.farmerId,
        storageName:r.storageName,
        cropType:r.cropType,
        tons:r.tons,
        fromDate:r.fromDate,
        pickupLocation:r.farmerName+"'s Farm",
        dropLocation:r.storageName,
        status:"pending",
        createdAt:new Date().toLocaleDateString(),
      };
      setTransportRequests(prev=>[...prev,tr]);
      return {...r,status:"accepted"};
    }));
    showToast("Request accepted! Transporter notified 🚛");
  };
  const handleDenyStorageReq=(id)=>{setStorageRequests(p=>p.map(r=>r.id===id?{...r,status:"denied"}:r));showToast("Request denied.","error");};

  // ── Styles ────────────────────────────────────────────────────────────────
  const S={
    app:{minHeight:"100vh",background:"#0E1F2B",color:"#E8EFF5",fontFamily:"'DM Sans','Segoe UI',system-ui,sans-serif"},
    hdr:{background:"linear-gradient(135deg,#0A1920 0%,#0E2535 60%,#0A1920 100%)",padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 2px 24px rgba(0,0,0,0.5)",position:"sticky",top:0,zIndex:100,borderBottom:"1px solid rgba(245,166,35,0.15)"},
    logo:{fontSize:22,fontWeight:900,background:"linear-gradient(90deg,#F5A623,#FFD166)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"},
    langBtn:(a)=>({padding:"5px 12px",borderRadius:8,border:"1.5px solid",borderColor:a?"#F5A623":"rgba(245,166,35,0.3)",background:a?"rgba(245,166,35,0.15)":"transparent",color:a?"#F5A623":"#7A9BB5",cursor:"pointer",fontSize:12,fontWeight:700,transition:"all 0.15s"}),
    authWrap:{minHeight:"100vh",background:"radial-gradient(ellipse at 25% 30%,#142433 0%,#0E1F2B 60%,#080F18 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20},
    authBox:{background:"#142433",border:"1px solid rgba(245,166,35,0.2)",borderRadius:20,padding:36,width:"100%",maxWidth:440,boxShadow:"0 20px 60px rgba(0,0,0,0.5)"},
    lbl:{fontSize:11,color:"#7A9BB5",marginBottom:5,display:"block",fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase"},
    inp:{background:"#0E1F2B",border:"1.5px solid rgba(245,166,35,0.2)",borderRadius:10,padding:"12px 14px",color:"#E8EFF5",fontSize:14,width:"100%",boxSizing:"border-box",outline:"none",transition:"border-color 0.2s"},
    btn:(c,sm)=>({padding:sm?"8px 16px":"13px 22px",borderRadius:10,border:"none",cursor:"pointer",fontWeight:700,fontSize:sm?12:14,background:c==="green"?"linear-gradient(135deg,#F5A623,#E8960F)":c==="red"?"linear-gradient(135deg,#E05252,#C0271A)":c==="blue"?"linear-gradient(135deg,#3DD68C,#27B872)":"rgba(245,166,35,0.12)",color:c==="green"||c==="red"||c==="blue"?"#1A2E40":"#F5A623",border:(!c||c==="")?"1px solid rgba(245,166,35,0.25)":"none",letterSpacing:"0.01em",boxShadow:c==="green"?"0 2px 16px rgba(245,166,35,0.35)":c==="red"?"0 2px 14px rgba(224,82,82,0.3)":c==="blue"?"0 2px 14px rgba(61,214,140,0.3)":"none",transition:"all 0.15s"}),
    card:{background:"#1A2E40",border:"1px solid rgba(245,166,35,0.12)",borderRadius:16,padding:20,marginBottom:14,boxShadow:"0 4px 24px rgba(0,0,0,0.3)"},
    cTitle:{fontSize:15,fontWeight:700,color:"#F5A623",marginBottom:14,display:"flex",alignItems:"center",gap:8},
    cropCard:{background:"#142433",borderRadius:14,padding:15,marginBottom:10,border:"1px solid rgba(245,166,35,0.1)",boxShadow:"0 2px 12px rgba(0,0,0,0.25)"},
    badge:(c)=>({display:"inline-flex",alignItems:"center",padding:"3px 11px",borderRadius:20,fontSize:11,fontWeight:700,background:c==="green"?"rgba(61,214,140,0.15)":c==="yellow"?"rgba(245,166,35,0.15)":c==="blue"?"rgba(96,165,250,0.12)":c==="red"?"rgba(224,82,82,0.15)":"rgba(245,166,35,0.1)",color:c==="green"?"#3DD68C":c==="yellow"?"#F5A623":c==="blue"?"#60A5FA":c==="red"?"#F07070":"#F5A623",border:`1px solid ${c==="green"?"rgba(61,214,140,0.3)":c==="yellow"?"rgba(245,166,35,0.3)":c==="blue"?"rgba(96,165,250,0.25)":c==="red"?"rgba(224,82,82,0.3)":"rgba(245,166,35,0.2)"}`}),
    stat:{background:"#1A2E40",borderRadius:16,padding:18,textAlign:"center",border:"1px solid rgba(245,166,35,0.12)",boxShadow:"0 4px 20px rgba(0,0,0,0.3)"},
    statN:{fontSize:28,fontWeight:900,color:"#F5A623",lineHeight:1.1},
    statL:{fontSize:11,color:"#7A9BB5",marginTop:4,fontWeight:600},
    tabBar:{display:"flex",gap:2,padding:"8px 16px",background:"#0A1920",borderBottom:"1px solid rgba(245,166,35,0.1)",overflowX:"auto"},
    tab:(a)=>({padding:"9px 16px",borderRadius:9,background:a?"rgba(245,166,35,0.12)":"transparent",color:a?"#F5A623":"#7A9BB5",border:a?"1px solid rgba(245,166,35,0.25)":"1px solid transparent",cursor:"pointer",fontSize:13,fontWeight:700,whiteSpace:"nowrap",transition:"all 0.15s"}),
    content:{padding:"18px 16px",maxWidth:840,margin:"0 auto"},
    g2:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12},
    overlay:{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",backdropFilter:"blur(4px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16},
    modal:{background:"#142433",border:"1px solid rgba(245,166,35,0.2)",borderRadius:20,padding:28,maxWidth:500,width:"100%",maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 80px rgba(0,0,0,0.6)"},
    toast:(tp)=>({position:"fixed",bottom:22,right:22,padding:"12px 22px",borderRadius:12,fontWeight:700,background:tp==="success"?"#F5A623":"#E05252",color:"#1A2E40",zIndex:9999,boxShadow:"0 8px 28px rgba(0,0,0,0.4)"}),
    h1:{fontSize:22,fontWeight:900,color:"#E8EFF5",marginBottom:4,letterSpacing:"-0.4px"},
    sub:{fontSize:13,color:"#7A9BB5",marginBottom:16},
  };

  const TABS={
    farmer:[{key:"dashboard",label:t.dashboard,icon:"📊"},{key:"crops",label:t.myCrops,icon:"🌾"},{key:"bookings",label:t.bookingRequests,icon:"📋"},{key:"prices",label:t.priceTransparency,icon:"📈"},{key:"harvest",label:t.harvestTiming,icon:"🤖"},{key:"logistics",label:t.logistics,icon:"🚛"}],
    buyer:[{key:"dashboard",label:t.dashboard,icon:"📊"},{key:"browse",label:t.browsecrops,icon:"🌾"},{key:"prices",label:t.priceTransparency,icon:"📈"},{key:"orders",label:"My Orders",icon:"📦"}],
    transport:[{key:"dashboard",label:t.dashboard,icon:"📊"},{key:"jobs",label:"Transport Jobs",icon:"🚛"},{key:"routes",label:"Storage Tasks",icon:"🏭"}],
    storage:[{key:"dashboard",label:t.dashboard,icon:"📊"},{key:"capacity",label:t.myCapacity,icon:"🏭"},{key:"reservations",label:t.reservations,icon:"📅"}],
  };

  const role=user?.role;
  const myCrops=user?crops.filter(c=>c.farmerId===user.id):[];
  const myBids=user?bookings.filter(b=>b.buyerId===user.id):[];
  const myFarmerBookings=bookings.filter(b=>myCrops.some(c=>c.id===b.cropId));

  // ── AUTH ──────────────────────────────────────────────────────────────────
  if (!user) {
    const isLogin=authMode==="login";

    const ROLE_CARDS=[
      {key:"farmer",    ico:"👨‍🌾", label:"Farmer",      color:"#3DD68C", bg:"linear-gradient(135deg,rgba(20,83,45,0.7),rgba(10,40,25,0.9))",   border:"rgba(245,166,35,0.25)",  em:"ramesh@farm.com",  pw:"farm123",  name:"Ramesh Patel"},
      {key:"buyer",     ico:"🛒",  label:"Buyer",        color:"#60A5FA", bg:"linear-gradient(135deg,rgba(30,58,138,0.7),rgba(15,30,80,0.9))",   border:"rgba(96,165,250,0.4)",  em:"arun@buy.com",    pw:"buy123",   name:"Arun Traders"},
      {key:"transport", ico:"🚛",  label:"Transporter",  color:"#fb923c", bg:"linear-gradient(135deg,rgba(124,45,18,0.7),rgba(70,25,10,0.9))",   border:"rgba(251,146,60,0.4)",  em:"speed@trans.com", pw:"trans123", name:"SpeedMove"},
      {key:"storage",   ico:"🏭",  label:"Storage",      color:"#A78BFA", bg:"linear-gradient(135deg,rgba(88,28,135,0.7),rgba(50,15,80,0.9))",   border:"rgba(192,132,252,0.4)", em:"cool@store.com",  pw:"store123", name:"CoolStore Ltd"},
    ];

    const sel = ROLE_CARDS.find(r=>r.key===selectedRole);

    return (
      <div style={S.authWrap}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700;9..40,800;9..40,900&display=swap');*{box-sizing:border-box}body{margin:0}input:focus,select:focus{border-color:#16a34a!important;outline:none;box-shadow:0 0 0 3px rgba(245,166,35,0.15)!important}@keyframes popIn{from{opacity:0;transform:scale(0.97) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
        <div style={S.authBox}>

          {/* Logo */}
          <div style={{textAlign:"center",marginBottom:22}}>
            <div style={{width:56,height:56,background:"linear-gradient(135deg,#16a34a,#4ade80)",borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 11px",boxShadow:"0 0 24px rgba(74,222,128,0.25)"}}>🌿</div>
            <div style={{fontSize:24,fontWeight:900,background:"linear-gradient(90deg,#4ade80,#86efac)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>HarvestSync</div>
            <div style={{color:"#7A9BB5",fontSize:12,marginTop:3}}>{t.tagline}</div>
          </div>

          {/* Lang */}
          <div style={{display:"flex",justifyContent:"center",gap:6,marginBottom:20}}>
            {["en","hi","te"].map(l=><button key={l} style={S.langBtn(lang===l)} onClick={()=>setLang(l)}>{l==="en"?"🇬🇧 EN":l==="hi"?"🇮🇳 हि":"🇮🇳 తె"}</button>)}
          </div>

          {/* Login / Signup toggle */}
          <div style={{display:"flex",background:"rgba(61,214,140,0.05)",borderRadius:11,padding:3,marginBottom:20,border:"1px solid rgba(255,255,255,0.06)"}}>
            {["login","signup"].map(m=>(
              <button key={m} onClick={()=>{setAuthMode(m);setAuthError("");setSelectedRole(null);setForm(f=>({...f,email:"",password:"",name:"",phone:"",confirm:"",role:"farmer"}));}}
                style={{flex:1,padding:"9px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:700,
                  background:authMode===m?"rgba(61,214,140,0.1)":"transparent",
                  color:authMode===m?"#3DD68C":"#7A9BB5",
                  outline:authMode===m?"1px solid rgba(74,222,128,0.2)":"none",
                  transition:"all 0.2s"}}>
                {m==="login"?"🔑 Login":"✨ Sign Up"}
              </button>
            ))}
          </div>

          {authError&&<div style={{background:"rgba(127,29,29,0.45)",color:"rgba(224,82,82,0.3)",padding:"10px 14px",borderRadius:10,marginBottom:14,fontSize:13,border:"1px solid rgba(239,68,68,0.25)"}}>⚠️ {authError}</div>}

          {/* ── LOGIN MODE: 4 role cards ── */}
          {isLogin&&(
            <div>
              <div style={{fontSize:12,color:"#7A9BB5",fontWeight:700,marginBottom:12,letterSpacing:"0.03em"}}>Select your account type to login</div>

              {/* 4 Role cards */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                {ROLE_CARDS.map(r=>{
                  const active=selectedRole===r.key;
                  return (
                    <div key={r.key} onClick={()=>{
                        setSelectedRole(active?null:r.key);
                        setForm(f=>({...f,email:active?"":r.em,password:active?"":r.pw}));
                        setAuthError("");
                      }}
                      style={{borderRadius:14,padding:"16px 12px",cursor:"pointer",textAlign:"center",
                        background:active?r.bg:"rgba(61,214,140,0.04)",
                        border:`2px solid ${active?r.color:"rgba(61,214,140,0.1)"}`,
                        boxShadow:active?`0 4px 20px ${r.border}`:"none",
                        transform:active?"translateY(-2px)":"none",
                        transition:"all 0.2s"}}>
                      <div style={{fontSize:32,marginBottom:8}}>{r.ico}</div>
                      <div style={{fontSize:14,fontWeight:800,color:active?r.color:"#7A9BB5"}}>{r.label}</div>
                      {active&&<div style={{marginTop:6,fontSize:10,color:r.color,fontWeight:600,background:"rgba(61,214,140,0.08)",borderRadius:6,padding:"2px 8px",display:"inline-block"}}>Selected ✓</div>}
                    </div>
                  );
                })}
              </div>

              {/* Credentials panel — shown when a role is selected */}
              {sel&&(
                <div style={{borderRadius:14,background:sel.bg,border:`1px solid ${sel.border}`,
                  padding:"14px 16px",marginBottom:16,animation:"popIn 0.2s ease both"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                    <div style={{fontSize:28}}>{sel.ico}</div>
                    <div>
                      <div style={{fontSize:15,fontWeight:900,color:sel.color}}>{sel.name}</div>
                      <div style={{fontSize:11,color:"rgba(255,255,255,0.45)"}}>{sel.label} Account</div>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                    <div style={{background:"rgba(61,214,140,0.1)",borderRadius:10,padding:"10px 12px"}}>
                      <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:700,letterSpacing:"0.08em",marginBottom:4}}>EMAIL</div>
                      <div style={{fontSize:12,color:"#E8EFF5",fontFamily:"monospace",wordBreak:"break-all"}}>{sel.em}</div>
                    </div>
                    <div style={{background:"rgba(61,214,140,0.1)",borderRadius:10,padding:"10px 12px"}}>
                      <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:700,letterSpacing:"0.08em",marginBottom:4}}>PASSWORD</div>
                      <div style={{fontSize:14,color:sel.color,fontFamily:"monospace",fontWeight:900,letterSpacing:"0.05em"}}>{sel.pw}</div>
                    </div>
                  </div>
                  <div style={{marginTop:10,fontSize:11,color:"rgba(255,255,255,0.35)",textAlign:"center"}}>↓ Credentials auto-filled below</div>
                </div>
              )}

              {/* Email + Password fields */}
              <div style={{marginBottom:11}}>
                <label style={S.lbl}>{t.email}</label>
                <input style={{...S.inp,borderColor:sel?sel.color:"rgba(61,214,140,0.1)"}} type="email" value={form.email} placeholder="you@example.com" onChange={e=>setForm({...form,email:e.target.value})}/>
              </div>
              <div style={{marginBottom:20}}>
                <label style={S.lbl}>{t.password}</label>
                <input style={{...S.inp,borderColor:sel?sel.color:"rgba(61,214,140,0.1)"}} type="password" value={form.password} placeholder="••••••••" onChange={e=>setForm({...form,password:e.target.value})}/>
              </div>

              <button style={{...S.btn("green"),width:"100%",fontSize:15,padding:"14px",
                background:sel?`linear-gradient(135deg,${sel.color}cc,${sel.color})`:"linear-gradient(135deg,#16a34a,#15803d)",
                color:"#000"}}
                onClick={handleLogin}>
                {sel?`${sel.ico} Login as ${sel.label}`:"🔑 Login"}
              </button>

              <div style={{textAlign:"center",marginTop:14,fontSize:13,color:"#7A9BB5"}}>
                {t.noAccount}{" "}<span style={{color:"#3DD68C",cursor:"pointer",fontWeight:700}} onClick={()=>{setAuthMode("signup");setAuthError("");setSelectedRole(null);}}>
                  {t.signup}
                </span>
              </div>
            </div>
          )}

          {/* ── SIGNUP MODE ── */}
          {!isLogin&&(
            <div>
              <div style={{marginBottom:11}}><label style={S.lbl}>{t.fullName}</label><input style={S.inp} value={form.name} placeholder="Ramesh Patel" onChange={e=>setForm({...form,name:e.target.value})}/></div>
              <div style={{marginBottom:11}}><label style={S.lbl}>{t.phone}</label><input style={S.inp} value={form.phone} placeholder="9876543210" onChange={e=>setForm({...form,phone:e.target.value})}/></div>
              <div style={{marginBottom:11}}>
                <label style={S.lbl}>{t.selectRole}</label>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginTop:4}}>
                  {ROLE_CARDS.map(r=>(
                    <div key={r.key} onClick={()=>setForm(f=>({...f,role:r.key}))}
                      style={{borderRadius:12,padding:"12px 6px",cursor:"pointer",textAlign:"center",
                        background:form.role===r.key?r.bg:"rgba(61,214,140,0.04)",
                        border:`2px solid ${form.role===r.key?r.color:"rgba(61,214,140,0.1)"}`,
                        transition:"all 0.18s"}}>
                      <div style={{fontSize:24,marginBottom:4}}>{r.ico}</div>
                      <div style={{fontSize:10,fontWeight:800,color:form.role===r.key?r.color:"#7A9BB5"}}>{r.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{marginBottom:11}}><label style={S.lbl}>{t.email}</label><input style={S.inp} type="email" value={form.email} placeholder="you@example.com" onChange={e=>setForm({...form,email:e.target.value})}/></div>
              <div style={{marginBottom:11}}><label style={S.lbl}>{t.password}</label><input style={S.inp} type="password" value={form.password} placeholder="••••••••" onChange={e=>setForm({...form,password:e.target.value})}/></div>
              <div style={{marginBottom:22}}><label style={S.lbl}>{t.confirmPass}</label><input style={S.inp} type="password" value={form.confirm} placeholder="••••••••" onChange={e=>setForm({...form,confirm:e.target.value})}/></div>
              <button style={{...S.btn("green"),width:"100%",fontSize:15,padding:"14px"}} onClick={handleSignup}>{t.signupBtn}</button>
              <div style={{textAlign:"center",marginTop:14,fontSize:13,color:"#7A9BB5"}}>
                {t.alreadyHave}{" "}<span style={{color:"#3DD68C",cursor:"pointer",fontWeight:700}} onClick={()=>{setAuthMode("login");setAuthError("");}}>
                  {t.login}
                </span>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }

    // ── Price panel ───────────────────────────────────────────────────────────
  const renderPrices=()=>{
    // For farmer: only show their sowed crops. For buyer: show all.
    const farmerCrops = role==="farmer" ? myCrops.filter(c=>MARKET_PRICES[c.name]) : [];
    const availableCropKeys = role==="farmer"
      ? [...new Set(farmerCrops.map(c=>c.name))].filter(n=>MARKET_PRICES[n])
      : Object.keys(MARKET_PRICES);

    // Default to first farmer crop if selPriceCrop not in their list
    const activeCrop = availableCropKeys.includes(selPriceCrop) ? selPriceCrop : (availableCropKeys[0]||Object.keys(MARKET_PRICES)[0]);
    const m = MARKET_PRICES[activeCrop];
    if(!m) return <div style={{color:"#7A9BB5",padding:40,textAlign:"center"}}>No market data for your crops yet.</div>;
    const avg = Math.round(m.history.reduce((a,b)=>a+b,0)/m.history.length);
    const saved = m.retail - m.wholesale;

    // Get all locations of this crop for the farmer
    const cropLocations = role==="farmer"
      ? farmerCrops.filter(c=>c.name===activeCrop).map(c=>c.location).filter(Boolean)
      : [];
    const locationLabel = cropLocations.length>0 ? cropLocations.join(" · ") : null;

    // Simulate location-based price variation (±10% based on location hash)
    const locationVariation = cropLocations.length>0
      ? (cropLocations[0].split("").reduce((a,c)=>a+c.charCodeAt(0),0)%20)-10
      : 0;
    const localWholesale = Math.round(m.wholesale * (1 + locationVariation/100));
    const localRetail = Math.round(m.retail * (1 + locationVariation/100));
    const trend = m.history.slice(-7);
    const trendUp = trend[trend.length-1] > trend[0];

    return (
      <div>
        <div style={S.h1}>📈 {t.priceTransparency}</div>
        <div style={S.sub}>{role==="farmer"?"Market trends for your sowed crops":"Live market rates"}</div>

        {/* Location context banner — farmer only */}
        {locationLabel&&(
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,padding:"10px 14px",borderRadius:12,background:"rgba(96,165,250,0.07)",border:"1px solid rgba(96,165,250,0.2)"}}>
            <span style={{fontSize:16}}>📍</span>
            <div>
              <div style={{fontSize:11,fontWeight:800,color:"#60A5FA",letterSpacing:"0.06em"}}>YOUR CROP LOCATION</div>
              <div style={{fontSize:12,color:"#E8EFF5",marginTop:1}}>{locationLabel} — showing local market rates</div>
            </div>
            <div style={{marginLeft:"auto",fontSize:11,fontWeight:800,color:trendUp?"#3DD68C":"#E05252",background:trendUp?"rgba(61,214,140,0.1)":"rgba(224,82,82,0.1)",padding:"3px 10px",borderRadius:20,border:`1px solid ${trendUp?"rgba(61,214,140,0.3)":"rgba(224,82,82,0.3)"}`}}>
              {trendUp?"📈 Trending Up":"📉 Trending Down"}
            </div>
          </div>
        )}

        {/* Crop tabs — only farmer's crops OR all crops for buyer */}
        <div style={{...S.card,padding:"12px 14px",marginBottom:12}}>
          {availableCropKeys.length===0?(
            <div style={{textAlign:"center",padding:"20px 0",color:"#7A9BB5"}}>
              <div style={{fontSize:32,marginBottom:8}}>🌱</div>
              <div style={{fontWeight:700}}>No crops sowed yet</div>
              <div style={{fontSize:12,marginTop:4}}>Add crops in "My Crops" to see market prices</div>
            </div>
          ):(
            <>
              <div style={{fontSize:11,fontWeight:800,color:"#4A6A7A",letterSpacing:"0.08em",marginBottom:10}}>
                {role==="farmer"?"YOUR SOWED CROPS":"ALL CROPS"}
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {availableCropKeys.map(c=>{
                  const cropObj = farmerCrops.find(fc=>fc.name===c);
                  return (
                    <button key={c} onClick={()=>setSelPriceCrop(c)}
                      style={{padding:"7px 14px",borderRadius:20,border:"1px solid",
                        borderColor:activeCrop===c?"#3DD68C":"rgba(61,214,140,0.1)",
                        background:activeCrop===c?"rgba(61,214,140,0.12)":"#142433",
                        color:activeCrop===c?"#3DD68C":"#7A9BB5",cursor:"pointer",fontSize:13,fontWeight:700,
                        display:"flex",alignItems:"center",gap:5}}>
                      {CROP_DATA[c]?.emoji} {c}
                      {cropObj?.location&&<span style={{fontSize:10,color:activeCrop===c?"rgba(61,214,140,0.7)":"#4A6A7A"}}>· {cropObj.location.split(",")[0]}</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {availableCropKeys.length>0&&(
          <div style={S.card}>
            {/* Local vs National price comparison */}
            {locationLabel&&(
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                <div style={{background:"rgba(61,214,140,0.07)",borderRadius:12,padding:"12px",border:"1px solid rgba(61,214,140,0.18)"}}>
                  <div style={{fontSize:10,fontWeight:800,color:"#3DD68C",letterSpacing:"0.06em",marginBottom:4}}>📍 LOCAL ({locationLabel.split("·")[0].trim().split(",")[0].toUpperCase()})</div>
                  <div style={{fontSize:22,fontWeight:900,color:"#E8EFF5"}}>Rs{localWholesale}<span style={{fontSize:12,color:"#7A9BB5",fontWeight:400}}>/kg</span></div>
                  <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Wholesale near you</div>
                </div>
                <div style={{background:"rgba(96,165,250,0.07)",borderRadius:12,padding:"12px",border:"1px solid rgba(96,165,250,0.18)"}}>
                  <div style={{fontSize:10,fontWeight:800,color:"#60A5FA",letterSpacing:"0.06em",marginBottom:4}}>🌐 NATIONAL AVG</div>
                  <div style={{fontSize:22,fontWeight:900,color:"#E8EFF5"}}>Rs{m.wholesale}<span style={{fontSize:12,color:"#7A9BB5",fontWeight:400}}>/kg</span></div>
                  <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Wholesale India avg</div>
                </div>
              </div>
            )}

            {/* Stats row */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
              {[
                {label:t.highestBid,val:`Rs${m.max}`,c:"#3DD68C"},
                {label:t.lowestBid,val:`Rs${m.min}`,c:"#F5A623"},
                {label:t.avgTrade,val:`Rs${avg}`,c:"#60A5FA"},
                {label:t.totalTrades,val:m.trades,c:"#A78BFA"}
              ].map((s,i)=>(
                <div key={i} style={{background:"#142433",borderRadius:12,padding:"11px 6px",textAlign:"center"}}>
                  <div style={{fontSize:17,fontWeight:900,color:s.c}}>{s.val}</div>
                  <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Price bars */}
            <div style={{background:"#142433",borderRadius:12,padding:14,marginBottom:14}}>
              <div style={{fontWeight:700,color:"#E8EFF5",marginBottom:12,fontSize:14}}>📊 {t.liveMarketPrices}</div>
              {[
                {label:t.mspInfo,val:m.msp,c:"#6366f1"},
                {label:`${t.wholesaleRate}${locationLabel?" (Local)":""}`,val:locationLabel?localWholesale:m.wholesale,c:"#F5A623"},
                {label:`${t.retailRate}${locationLabel?" (Local)":""}`,val:locationLabel?localRetail:m.retail,c:"#E05252"}
              ].map((b,i)=>(
                <div key={i} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:12,color:"#7A9BB5"}}>{b.label}</span>
                    <span style={{fontSize:13,fontWeight:700,color:b.c}}>Rs{b.val}/kg</span>
                  </div>
                  <div style={{height:7,background:"rgba(61,214,140,0.1)",borderRadius:4}}>
                    <div style={{height:"100%",borderRadius:4,background:b.c,width:`${(b.val/m.retail)*88}%`,transition:"width 0.5s"}}/>
                  </div>
                </div>
              ))}
            </div>

            {/* Savings banner */}
            <div style={{background:"linear-gradient(135deg,rgba(20,83,45,0.45),rgba(22,101,52,0.35))",border:"1px solid rgba(74,222,128,0.18)",borderRadius:12,padding:14,marginBottom:14}}>
              <div style={{color:"#3DD68C",fontWeight:700,marginBottom:2,fontSize:13}}>{t.middlemanCut}</div>
              <div style={{fontSize:28,fontWeight:900,color:"#E8EFF5"}}>Rs{saved}/kg</div>
              <div style={{color:"#3DD68C",fontSize:12,marginTop:4}}>{t.directTradeSaving}</div>
            </div>

            {/* 30-day trend chart */}
            <div style={{background:"#142433",borderRadius:12,padding:14}}>
              <div style={{fontWeight:700,color:"#E8EFF5",marginBottom:4,fontSize:14}}>
                📈 {t.priceHistory} — {activeCrop}
                {locationLabel&&<span style={{fontSize:11,color:"#60A5FA",marginLeft:8}}>📍 {locationLabel.split("·")[0].trim()}</span>}
              </div>
              <div style={{fontSize:11,color:"#7A9BB5",marginBottom:8}}>Last 30 days · Local market trend</div>
              <Sparkline data={m.history}/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#7A9BB5",marginTop:4}}>
                <span>{t.thirtyDaysAgo}</span>
                <span style={{color:trendUp?"#3DD68C":"#E05252",fontWeight:700}}>
                  {trendUp?"↑":"↓"} {t.todayPrice}: Rs{m.history[m.history.length-1]}/kg
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ── AI Harvest Image for Booking Requests ──────────────────────────────────
  const renderHarvestPredictionCard=(crop)=>{
    const pred = predictHarvest(crop.name, crop.plantDate);
    const cd = CROP_DATA[crop.name];
    if(!pred || !cd) return null;
    const mNames=t.monthNames||["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return (
      <div style={{background:"linear-gradient(135deg,rgba(6,18,36,0.95),rgba(10,25,50,0.9))",border:`1px solid ${cd.color}30`,borderRadius:16,overflow:"hidden",marginBottom:12}}>
        {/* AI Illustration Header */}
        <div style={{position:"relative"}}>
          <CropIllustration crop={crop.name} progress={pred.progress}/>
          <div style={{position:"absolute",top:10,left:12,background:"rgba(0,0,0,0.7)",backdropFilter:"blur(8px)",borderRadius:8,padding:"4px 10px",display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontSize:10,fontWeight:800,color:"#3DD68C",letterSpacing:"0.08em"}}>🤖 AI HARVEST PREDICTION</span>
          </div>
          <div style={{position:"absolute",top:10,right:12,background:pred.isMarketPeak?"rgba(20,83,45,0.85)":"rgba(120,53,15,0.85)",backdropFilter:"blur(8px)",borderRadius:8,padding:"4px 10px",border:`1px solid ${pred.isMarketPeak?"#3DD68C":"#F5A623"}40`}}>
            <span style={{fontSize:11,fontWeight:800,color:pred.isMarketPeak?"#3DD68C":"#FFD166"}}>Score: {pred.score}/100</span>
          </div>
        </div>
        {/* Prediction Details */}
        <div style={{padding:"14px 16px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
            {[
              {icon:"📅",label:"Optimal From",val:fmtDate(pred.optS,mNames),c:"#3DD68C"},
              {icon:"⏳",label:"Days Away",val:`${pred.daysToHarvest} days`,c:"#60A5FA"},
              {icon:"🌱",label:"Stage",val:cd.stages[pred.stageIdx],c:cd.color},
            ].map((item,i)=>(
              <div key={i} style={{background:"rgba(61,214,140,0.05)",borderRadius:10,padding:"10px 8px",textAlign:"center",border:"1px solid rgba(255,255,255,0.06)"}}>
                <div style={{fontSize:18,marginBottom:4}}>{item.icon}</div>
                <div style={{fontSize:13,fontWeight:800,color:item.c}}>{item.val}</div>
                <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{item.label}</div>
              </div>
            ))}
          </div>
          <div style={{background:pred.isMarketPeak?"rgba(61,214,140,0.08)":"rgba(120,53,15,0.25)",borderRadius:10,padding:"10px 14px",border:`1px solid ${pred.isMarketPeak?"rgba(245,166,35,0.25)":"rgba(251,191,36,0.2)"}`}}>
            <div style={{fontSize:12,color:pred.isMarketPeak?"#3DD68C":"#fcd34d",fontWeight:600}}>
              {pred.isMarketPeak?"✅ Market Peak Season — Best prices expected!":"ℹ️ Off-peak season — Consider cold storage for better prices"}
            </div>
          </div>
          <div style={{marginTop:10,fontSize:11,color:"#7A9BB5",lineHeight:1.5,padding:"8px 10px",background:"rgba(61,214,140,0.04)",borderRadius:8}}>
            💡 {cd.tips.en}
          </div>
        </div>
      </div>
    );
  };

  // ── Shared Pipeline Tracker ──────────────────────────────────────────────────
  const renderPipelineTracker=({bookingId,bookingStatus})=>{
    const transJob=transport.find(j=>j.source==="booking"&&j.bookingId===bookingId);
    const farmerAccepted=bookingStatus==="confirmed";
    const farmerRejected=bookingStatus==="rejected";
    const cropBooked=bookingStatus==="not_selected";
    const transAccepted=!!(transJob&&transJob.status==="accepted");
    const isDelivered=deliveredBookings.has(bookingId);

    const steps=[
      {key:"buyer",  icon:"🛒", label:"You",
        sublabel:"Request sent",
        done:true, rejected:false, active:false},
      {key:"farmer", icon:"👨‍🌾", label:"Farmer",
        sublabel:farmerAccepted?"✅ Accepted":farmerRejected?"❌ Declined":cropBooked?"🔒 Sold to other":"⏳ Reviewing",
        done:farmerAccepted, rejected:farmerRejected, active:!farmerAccepted&&!farmerRejected&&!cropBooked},
      {key:"trans",  icon:"🚛", label:"Transporter",
        sublabel:isDelivered?"✅ Delivered":transAccepted?"🚛 In transit":farmerAccepted?"⏳ Awaiting":"—",
        done:transAccepted||isDelivered, rejected:false, active:farmerAccepted&&!transAccepted&&!isDelivered},
      {key:"deliver",icon:"📦", label:"Delivered",
        sublabel:isDelivered?"✅ Complete":"Pending",
        done:isDelivered, rejected:false, active:transAccepted&&!isDelivered},
    ];

    const chipColor=farmerRejected?"#E05252":cropBooked?"#7A9BB5":isDelivered?"#3DD68C":transAccepted?"#3DD68C":farmerAccepted?"#F5A623":"#60A5FA";
    const chipBg=farmerRejected?"rgba(224,82,82,0.1)":cropBooked?"rgba(122,155,181,0.1)":isDelivered?"rgba(61,214,140,0.1)":transAccepted?"rgba(61,214,140,0.1)":farmerAccepted?"rgba(245,166,35,0.1)":"rgba(96,165,250,0.1)";
    const chipBorder=farmerRejected?"rgba(224,82,82,0.25)":cropBooked?"rgba(122,155,181,0.25)":isDelivered?"rgba(61,214,140,0.25)":transAccepted?"rgba(61,214,140,0.25)":farmerAccepted?"rgba(245,166,35,0.25)":"rgba(96,165,250,0.25)";
    const chipLabel=farmerRejected?"❌ DECLINED":cropBooked?"🔒 CROP SOLD":isDelivered?"✅ DELIVERED":transAccepted?"🚛 IN TRANSIT":farmerAccepted?"⏳ AT TRANSPORTER":"⏳ AT FARMER";

    return (
      <div style={{background:"rgba(8,18,28,0.85)",borderRadius:14,padding:"16px 14px",border:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:9,color:"#4A6A7A",fontWeight:800,letterSpacing:"0.1em"}}>ORDER JOURNEY</div>
          <div style={{fontSize:9,fontWeight:800,padding:"2px 9px",borderRadius:20,color:chipColor,background:chipBg,border:`1px solid ${chipBorder}`}}>
            {chipLabel}
          </div>
        </div>
        <div style={{display:"flex",alignItems:"flex-start"}}>
          {steps.map((step,i)=>{
            const isLast=i===steps.length-1;
            const dotColor=step.rejected?"#E05252":step.active?"#60A5FA":step.done?"#3DD68C":"rgba(74,106,122,0.3)";
            const lineColor=steps[i+1]?.done?"#3DD68C":step.done&&steps[i+1]?.active?"rgba(96,165,250,0.4)":"rgba(255,255,255,0.07)";
            return (
              <div key={step.key} style={{display:"flex",alignItems:"flex-start",flex:isLast?"none":1}}>
                <div style={{textAlign:"center",minWidth:60}}>
                  <div style={{width:36,height:36,borderRadius:"50%",margin:"0 auto 6px",
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,
                    background:step.rejected?"rgba(224,82,82,0.13)":step.active?"rgba(96,165,250,0.13)":step.done?"rgba(61,214,140,0.13)":"rgba(74,106,122,0.07)",
                    border:`2px solid ${dotColor}`,
                    boxShadow:step.active?"0 0 14px rgba(96,165,250,0.5)":step.done&&!step.rejected?`0 0 10px ${dotColor}40`:"none",
                    animation:step.active?"activePulse 1.6s ease-in-out infinite":"none",
                    transition:"all 0.4s"}}>
                    {step.icon}
                  </div>
                  <div style={{fontSize:9,fontWeight:800,lineHeight:1.2,
                    color:step.rejected?"#E05252":step.active?"#60A5FA":step.done?"#3DD68C":"#4A6A7A"}}>
                    {step.label}
                  </div>
                  <div style={{fontSize:8,marginTop:2,
                    color:step.rejected?"rgba(224,82,82,0.75)":step.active?"rgba(96,165,250,0.8)":step.done?"rgba(61,214,140,0.7)":"#374B57"}}>
                    {step.sublabel}
                  </div>
                </div>
                {!isLast&&(
                  <div style={{position:"relative",flex:1,height:2,marginTop:17}}>
                    <div style={{position:"absolute",inset:0,background:"rgba(255,255,255,0.06)",borderRadius:1}}/>
                    <div style={{position:"absolute",inset:0,background:lineColor,borderRadius:1,transition:"background 0.6s"}}/>
                    {step.done&&steps[i+1]?.active&&(
                      <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",width:6,height:6,borderRadius:"50%",background:"#60A5FA",animation:"travelDot 1.8s linear infinite",boxShadow:"0 0 6px #60A5FA"}}/>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <style>{`
          @keyframes activePulse{0%,100%{box-shadow:0 0 8px rgba(96,165,250,0.3)}50%{box-shadow:0 0 20px rgba(96,165,250,0.7)}}
          @keyframes travelDot{0%{left:0%}100%{left:100%}}
        `}</style>
        <div style={{marginTop:12,padding:"10px 14px",borderRadius:10,
          background:chipBg,border:`1px solid ${chipBorder}`}}>
          <div style={{fontSize:11,fontWeight:700,color:chipColor}}>
            {farmerRejected
              ?"❌ Farmer declined your request. Try booking from another farmer."
              :cropBooked
              ?"🔒 Farmer accepted another buyer's request. Try booking from another farmer."
              :isDelivered
              ?"✅ Order complete! Your crop has been delivered successfully."
              :transAccepted
              ?"🚛 Transporter picked up — your crop is on the way to you!"
              :farmerAccepted
              ?"⏳ Farmer confirmed! Waiting for a transporter to pick up your crop."
              :"⏳ Request sent to farmer — waiting for them to accept or decline."}
          </div>
          {transAccepted&&!isDelivered&&(
            <button onClick={()=>setDeliveredBookings(prev=>new Set([...prev,bookingId]))}
              style={{marginTop:10,width:"100%",padding:"9px",borderRadius:8,border:"none",cursor:"pointer",fontWeight:800,fontSize:12,background:"linear-gradient(135deg,#3DD68C,#27B872)",color:"#1A2E40",boxShadow:"0 2px 12px rgba(61,214,140,0.3)"}}>
              📦 Mark as Delivered
            </button>
          )}
        </div>
      </div>
    );
  };

    // ── Farmer ────────────────────────────────────────────────────────────────
  const renderFarmer=()=>{
    if(activeTab==="prices") return renderPrices();

    if(activeTab==="dashboard") {
      const pendingCount=myFarmerBookings.filter(b=>b.status==="pending").length;
      return (
        <div>
          <div style={{marginBottom:20}}>
            <div style={{color:"#7A9BB5",fontSize:14}}>👋 {t.welcomeBack},</div>
            <div style={{fontSize:26,fontWeight:900,color:"#E8EFF5",letterSpacing:"-0.5px"}}>{user.name}</div>
            <div style={{fontSize:13,color:"#3DD68C",marginTop:4}}>👨‍🌾 Farmer Dashboard</div>
          </div>
          {/* Stats Grid */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:20}}>
            {[
              {num:myCrops.length,label:t.myCrops,icon:"🌾",color:"#3DD68C",to:"crops"},
              {num:pendingCount,label:"Pending Requests",icon:"🔔",color:"#F5A623",to:"bookings"},
              {num:myCrops.filter(c=>c.status==="booked").length,label:t.booked,icon:"✅",color:"#60A5FA",to:null},
              {num:`Rs${myCrops.reduce((a,c)=>a+c.price*c.qty,0).toLocaleString()}`,label:t.portfolio,icon:"💰",color:"#A78BFA",to:null}
            ].map((s,i)=>(
              <div key={i} style={{...S.stat,cursor:s.to?"pointer":"default",transition:"all 0.2s",border:`1px solid ${s.color}18`}} onClick={()=>s.to&&setActiveTab(s.to)}>
                <div style={{fontSize:28,marginBottom:6}}>{s.icon}</div>
                <div style={{...S.statN,color:s.color}}>{s.num}</div>
                <div style={S.statL}>{s.label}{s.to&&<span style={{color:s.color,marginLeft:5}}>→</span>}</div>
              </div>
            ))}
          </div>
          {/* Weather */}
          <div style={S.card}>
            <div style={S.cTitle}>🌤️ 7-Day Weather Forecast</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
              {WEATHER.map((w,i)=>(
                <div key={i} style={{textAlign:"center",padding:"10px 4px",background:"#142433",borderRadius:10,border:w.rain>50?"1px solid rgba(96,165,250,0.2)":"1px solid transparent"}}>
                  <div style={{fontSize:10,color:"#7A9BB5",fontWeight:700}}>{w.day}</div>
                  <div style={{fontSize:20,margin:"6px 0"}}>{w.icon}</div>
                  <div style={{fontSize:12,fontWeight:700,color:"#E8EFF5"}}>{w.temp}°</div>
                  <div style={{fontSize:10,color:"#60A5FA"}}>{w.rain}%</div>
                </div>
              ))}
            </div>
          </div>
          {/* Quick nav cards */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div style={{...S.card,cursor:"pointer",background:"linear-gradient(135deg,#1A2E40,#142433)",border:"1px solid rgba(74,222,128,0.15)"}} onClick={()=>setActiveTab("crops")}>
              <div style={{fontSize:28,marginBottom:8}}>🌾</div>
              <div style={{fontSize:15,fontWeight:800,color:"#3DD68C"}}>My Crops</div>
              <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>{myCrops.length} crops listed</div>
            </div>
            <div style={{...S.card,cursor:"pointer",background:"linear-gradient(135deg,#FEFDF5,#FEF7E6)",border:"1px solid rgba(245,158,11,0.15)"}} onClick={()=>setActiveTab("bookings")}>
              <div style={{fontSize:28,marginBottom:8}}>📋</div>
              <div style={{fontSize:15,fontWeight:800,color:"#F5A623"}}>Booking Requests</div>
              <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>{pendingCount} pending requests</div>
            </div>
          </div>
        </div>
      );
    }

    if(activeTab==="crops") {
      return (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div>
              <div style={S.h1}>🌾 {t.myCrops}</div>
              <div style={S.sub}>Manage your listed crops</div>
            </div>
            <button style={{...S.btn("green",true),display:"flex",alignItems:"center",gap:6}} onClick={()=>setShowAddCrop(v=>!v)}>
              {showAddCrop?"✕ Close":"＋ Add Crop"}
            </button>
          </div>
          {showAddCrop&&(
            <div style={{...S.card,border:"1px solid rgba(74,222,128,0.2)",marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <div style={{fontSize:14,fontWeight:800,color:"#3DD68C"}}>＋ List New Crop</div>
              </div>
              <div style={S.g2}>
                {/* Crop Name with big dropdown */}
                <div style={{gridColumn:"1/-1"}}>
                  <label style={S.lbl}>🌱 {t.cropName}</label>
                  <div style={{position:"relative"}}>
                    <select style={{...S.inp,appearance:"none",paddingRight:40,fontSize:14}} value={newCrop.name} onChange={e=>setNewCrop({...newCrop,name:e.target.value})}>
                      <option value="">— Select your crop —</option>
                      <optgroup label="🍅 Vegetables">
                        <option value="Tomatoes">🍅 Tomatoes (60–80 days)</option>
                        <option value="Onions">🧅 Onions (90–120 days)</option>
                        <option value="Potatoes">🥔 Potatoes (70–120 days)</option>
                        <option value="Chillies">🌶️ Chillies (70–120 days)</option>
                        <option value="Cauliflower">🥦 Cauliflower (55–80 days)</option>
                        <option value="Garlic">🧄 Garlic (120–180 days)</option>
                      </optgroup>
                      <optgroup label="🌾 Grains & Cereals">
                        <option value="Wheat">🌾 Wheat (110–150 days)</option>
                        <option value="Rice">🌿 Rice (100–130 days)</option>
                        <option value="Corn">🌽 Corn (60–100 days)</option>
                        <option value="Soybeans">🫘 Soybeans (75–120 days)</option>
                      </optgroup>
                      <optgroup label="💰 Cash Crops">
                        <option value="Sugarcane">🎋 Sugarcane (270–365 days)</option>
                        <option value="Cotton">🌸 Cotton (150–180 days)</option>
                        <option value="Groundnut">🥜 Groundnut (90–130 days)</option>
                        <option value="Turmeric">🟡 Turmeric (210–270 days)</option>
                      </optgroup>
                      <optgroup label="🍌 Fruits">
                        <option value="Banana">🍌 Banana (270–365 days)</option>
                        <option value="Mango">🥭 Mango (90–120 days)</option>
                      </optgroup>
                    </select>
                    <span style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",color:"#3DD68C",fontSize:16,pointerEvents:"none"}}>▾</span>
                  </div>
                  {newCrop.name&&CROP_DATA[newCrop.name]&&(
                    <div style={{marginTop:6,fontSize:11,color:"#3DD68C",background:"rgba(61,214,140,0.07)",borderRadius:6,padding:"4px 10px",border:"1px solid rgba(74,222,128,0.12)"}}>
                      🤖 AI will predict harvest in {CROP_DATA[newCrop.name].minDays}–{CROP_DATA[newCrop.name].maxDays} days from planting date
                    </div>
                  )}
                </div>
                {/* Quantity with voice */}
                <div>
                  <label style={S.lbl}>📦 {t.quantity}</label>
                                      <input style={S.inp} value={newCrop.qty} placeholder="e.g. 500" onChange={e=>setNewCrop({...newCrop,qty:e.target.value})}/>
                </div>
                {/* Price with voice */}
                <div>
                  <label style={S.lbl}>💰 {t.price} (Rs/kg)</label>
                                      <input style={S.inp} value={newCrop.price} placeholder="e.g. 18" onChange={e=>setNewCrop({...newCrop,price:e.target.value})}/>
                </div>
                {/* Plant Date */}
                <div>
                  <label style={S.lbl}>🗓️ {t.plantDate}</label>
                  <input style={S.inp} type="date" value={newCrop.plantDate} onChange={e=>setNewCrop({...newCrop,plantDate:e.target.value})}/>
                </div>
                {/* Harvest Date */}
                <div>
                  <label style={S.lbl}>🌾 {t.expectedHarvest}</label>
                  <input style={S.inp} type="date" value={newCrop.harvestDate} onChange={e=>setNewCrop({...newCrop,harvestDate:e.target.value})}/>
                </div>
                {/* Location with voice */}
                <div style={{gridColumn:"1/-1"}}>
                  <label style={S.lbl}>📍 {t.location}</label>
                                      <input style={S.inp} value={newCrop.location} placeholder="e.g. Nashik, Maharashtra" onChange={e=>setNewCrop({...newCrop,location:e.target.value})}/>
                </div>
              </div>
              <div style={{display:"flex",gap:8,marginTop:14}}>
                <button style={{...S.btn("green"),flex:1}} onClick={handleAddCrop}>✓ {t.addCropBtn}</button>
                <button style={{...S.btn("",true)}} onClick={()=>setShowAddCrop(false)}>{t.cancel}</button>
              </div>
            </div>
          )}
          {myCrops.length===0?(
            <div style={{...S.card,textAlign:"center",padding:40,color:"#7A9BB5"}}>
              <div style={{fontSize:40,marginBottom:12}}>🌱</div>
              <div style={{fontWeight:700,color:"#7A9BB5"}}>No crops listed yet</div>
              <div style={{fontSize:12,marginTop:4}}>Click "Add Crop" to get started</div>
            </div>
          ):myCrops.map(crop=>{
            const cd=CROP_DATA[crop.name];
            const pred=predictHarvest(crop.name,crop.plantDate);
            const cropBookings=bookings.filter(b=>b.cropId===crop.id);
            const pendingBids=cropBookings.filter(b=>b.status==="pending").length;
            return (
              <div key={crop.id} style={{...S.cropCard,borderLeft:`3px solid ${cd?.color||"#3DD68C"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:42,height:42,borderRadius:12,background:cropBg(crop.name),display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{cd?.emoji||"🌿"}</div>
                    <div>
                      <div style={{fontWeight:800,fontSize:16,color:"#E8EFF5"}}>{crop.name}</div>
                      <div style={{fontSize:12,color:"#7A9BB5"}}>📍 {crop.location}</div>
                    </div>
                  </div>
                  <span style={S.badge(crop.status==="available"?"green":crop.status==="booked"?"blue":"gray")}>{crop.status}</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
                  {[
                    {label:"Quantity",val:`${crop.qty} kg`},
                    {label:"Price",val:`Rs${crop.price}/kg`},
                    {label:"Requests",val:`${pendingBids} pending`,c:"#F5A623"},
                  ].map((item,i)=>(
                    <div key={i} style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                      <div style={{fontSize:13,fontWeight:800,color:item.c||"#E8EFF5"}}>{item.val}</div>
                      <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{item.label}</div>
                    </div>
                  ))}
                </div>
                {pred&&(
                  <div style={{display:"flex",alignItems:"center",gap:8,background:"rgba(61,214,140,0.06)",borderRadius:8,padding:"8px 12px",border:"1px solid rgba(74,222,128,0.12)"}}>
                    <span style={{fontSize:12}}>🤖</span>
                    <span style={{fontSize:12,color:"#3DD68C",fontWeight:600}}>AI: Harvest in ~{pred.daysToHarvest} days · {cd?.stages[pred.stageIdx]} stage · {pred.progress}% grown</span>
                  </div>
                )}
                {pendingBids>0&&(
                  <div style={{marginTop:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:12,color:"#F5A623"}}>🔔 {pendingBids} booking request{pendingBids>1?"s":""} waiting</span>
                    <button style={{...S.btn("",true),fontSize:11,padding:"5px 12px",color:"#F5A623",border:"1px solid rgba(245,158,11,0.3)"}} onClick={()=>setActiveTab("bookings")}>View Requests →</button>
                  </div>
                )}
                {crop.status==="booked"&&(()=>{
                  const confirmedBid=cropBookings.find(b=>b.status==="confirmed");
                  if(!confirmedBid) return null;
                  const transJob=transport.find(j=>j.source==="booking"&&j.bookingId===confirmedBid.id);
                  const transAccepted=transJob&&transJob.status==="accepted";
                  return (
                    <div style={{marginTop:10,padding:"8px 12px",borderRadius:10,background:transAccepted?"rgba(61,214,140,0.07)":"rgba(96,165,250,0.07)",border:`1px solid ${transAccepted?"rgba(61,214,140,0.2)":"rgba(96,165,250,0.2)"}`}}>
                      <div style={{fontSize:11,fontWeight:700,color:transAccepted?"#3DD68C":"#60A5FA"}}>
                        🚛 Logistics: {transAccepted?"Confirmed — Pickup scheduled!":"Awaiting transporter acceptance"}
                      </div>
                      {transJob&&<div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{transJob.pickupFrom} → {transJob.deliverTo} · 📅 {transJob.date}{calcDistance(transJob.pickupFrom,transJob.deliverTo)?` · 📏 ${calcDistance(transJob.pickupFrom,transJob.deliverTo)} km`:""}</div>}
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      );
    }

    if(activeTab==="bookings") {
      // Group bookings by crop
      const cropGroups={};
      myFarmerBookings.forEach(b=>{
        if(!cropGroups[b.cropId]) cropGroups[b.cropId]=[];
        cropGroups[b.cropId].push(b);
      });
      return (
        <div>
          <div style={S.h1}>📋 {t.bookingRequests}</div>
          <div style={S.sub}>Review and manage buyer requests for your crops</div>
          {Object.keys(cropGroups).length===0?(
            <div style={{...S.card,textAlign:"center",padding:40}}>
              <div style={{fontSize:40,marginBottom:12}}>📭</div>
              <div style={{color:"#7A9BB5",fontWeight:700}}>{t.noOffers}</div>
            </div>
          ):Object.keys(cropGroups).map(cropId=>{
            const crop=myCrops.find(c=>c.id===Number(cropId)||c.id===cropId);
            if(!crop) return null;
            const cd=CROP_DATA[crop.name];
            const bids=cropGroups[cropId];
            return (
              <div key={cropId} style={{marginBottom:24}}>
                {/* Crop Header */}
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,padding:"12px 16px",background:"rgba(61,214,140,0.04)",borderRadius:14,border:`1px solid ${cd?.color||"#3DD68C"}25`}}>
                  <div style={{width:46,height:46,borderRadius:13,background:cropBg(crop.name),display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{cd?.emoji||"🌿"}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:900,fontSize:17,color:"#E8EFF5"}}>{crop.name}</div>
                    <div style={{fontSize:12,color:"#7A9BB5"}}>📍 {crop.location} · {crop.qty}kg available · Rs{crop.price}/kg asking</div>
                  </div>
                  <span style={S.badge(crop.status==="available"?"green":"blue")}>{crop.status}</span>
                </div>

                {/* Booking Requests for this crop */}
                <div style={{...S.card,border:`1px solid rgba(255,255,255,0.06)`}}>
                  <div style={{fontSize:13,fontWeight:800,color:"#7A9BB5",marginBottom:12,letterSpacing:"0.05em",textTransform:"uppercase"}}>
                    🔖 {bids.length} Booking Request{bids.length>1?"s":""}
                  </div>
                  {bids.map(b=>{
                    const pc=priceCompare(b.price,crop.marketPrice||crop.price);
                    const isBelowMSP=MARKET_PRICES[crop.name]&&b.price<MARKET_PRICES[crop.name].msp;
                    return (
                      <div key={b.id} style={{background:"rgba(61,214,140,0.04)",borderRadius:12,padding:14,marginBottom:10,border:"1px solid rgba(255,255,255,0.06)"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                          <div>
                            <div style={{fontWeight:800,fontSize:15,color:"#E8EFF5"}}>🛒 {b.buyerName}</div>
                            <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Pickup: {b.pickupDate}</div>
                          </div>
                          <span style={S.badge(b.status==="pending"?"yellow":b.status==="confirmed"?"green":"gray")}>{b.status}</span>
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>
                          {[
                            {label:"Offered Price",val:`Rs${b.price}/kg`,c:pc.color},
                            {label:"Quantity",val:`${b.qty} kg`},
                            {label:"Total Value",val:`Rs${(b.price*b.qty).toLocaleString()}`},
                          ].map((item,i)=>(
                            <div key={i} style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                              <div style={{fontSize:13,fontWeight:800,color:item.c||"#E8EFF5"}}>{item.val}</div>
                              <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{item.label}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{fontSize:11,padding:"6px 10px",borderRadius:7,marginBottom:10,background:pc.color==="#3DD68C"?"rgba(61,214,140,0.08)":pc.color==="#F5A623"?"rgba(245,166,35,0.08)":"rgba(96,165,250,0.06)",color:pc.color,fontWeight:600}}>
                          💬 {pc.label} {isBelowMSP&&"· ⚠️ Below MSP"}
                        </div>
                        {b.status==="pending"&&(
                          <div style={{display:"flex",gap:8}}>
                            <button style={{...S.btn("green",true),flex:1}} onClick={()=>handleAcceptBooking(b.id,crop.id)}>✓ {t.accept}</button>
                            <button style={{...S.btn("red",true),flex:1}} onClick={()=>handleRejectBooking(b.id)}>✕ {t.reject}</button>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if(activeTab==="harvest") {
      const harvestCrops=myCrops.filter(c=>c.plantDate);
      const selCrop=harvestCrops.find(c=>c.id===selPredCrop)||harvestCrops[0];
      const pred=selCrop?predictHarvest(selCrop.name,selCrop.plantDate):null;
      const cd=selCrop?CROP_DATA[selCrop.name]:null;
      const mNames=t.monthNames||["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

      return (
        <div>
          <div style={S.h1}>{t.aiPredTitle}</div>
          <div style={S.sub}>AI-powered crop maturity & harvest prediction</div>

          {/* ── Section 1: All My Crops ── */}
          <div style={{...S.card,marginBottom:14,border:"1px solid rgba(74,222,128,0.12)"}}>
            <div style={{fontSize:14,fontWeight:800,color:"#E8EFF5",marginBottom:4}}>🌾 My Crops</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginBottom:14}}>Tap any crop to see full harvest prediction below</div>
            {harvestCrops.length===0?(
              <div style={{textAlign:"center",padding:"28px 0",color:"#7A9BB5"}}>
                <div style={{fontSize:36,marginBottom:8}}>🌱</div>
                <div style={{fontWeight:700,color:"#7A9BB5"}}>{t.noCropToPred}</div>
                <div style={{fontSize:12,marginTop:4,color:"#7A9BB5"}}>Go to "My Crops" tab and add a crop with a planting date</div>
              </div>
            ):(
              <>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {harvestCrops.map(c=>{
                  const ccd=CROP_DATA[c.name];
                  const cpred=predictHarvest(c.name,c.plantDate);
                  const stageLabel=cpred?ccd?.stages[cpred.stageIdx]:"Unknown";
                  const isGrowing=cpred&&cpred.progress<80;
                  const isActive=selCrop?.id===c.id;
                  return (
                    <div key={c.id} onClick={()=>setSelPredCrop(c.id)}
                      style={{borderRadius:14,padding:"14px 12px",cursor:"pointer",
                        background:isActive?`${ccd?.color||"#3DD68C"}15`:"#142433",
                        border:`2px solid ${isActive?(ccd?.color||"#3DD68C"):"rgba(61,214,140,0.1)"}`,
                        boxShadow:isActive?`0 0 16px ${ccd?.color||"#3DD68C"}30`:"none",
                        transition:"all 0.2s"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                        <div style={{width:38,height:38,borderRadius:10,background:`${ccd?.color||"#3DD68C"}20`,
                          border:`1px solid ${ccd?.color||"#3DD68C"}40`,display:"flex",alignItems:"center",
                          justifyContent:"center",fontSize:20}}>{ccd?.emoji||"🌿"}</div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:13,fontWeight:800,color:isActive?(ccd?.color||"#3DD68C"):"#E8EFF5",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}</div>
                          <div style={{fontSize:10,color:"#7A9BB5"}}>📍 {c.location}</div>
                        </div>
                      </div>
                      <div style={{marginBottom:6,display:"inline-flex",alignItems:"center",gap:5,
                        background:isGrowing?"rgba(96,165,250,0.15)":"rgba(61,214,140,0.1)",
                        border:`1px solid ${isGrowing?"rgba(96,165,250,0.3)":"rgba(61,214,140,0.22)"}`,
                        borderRadius:20,padding:"2px 9px",fontSize:10,fontWeight:800,
                        color:isGrowing?"#60A5FA":"#3DD68C"}}>
                        {isGrowing?"🌱 Growing":"🌾 Ready"} · {stageLabel}
                      </div>
                      {cpred&&(
                        <>
                          <div style={{height:4,background:"rgba(61,214,140,0.1)",borderRadius:2,marginBottom:5,overflow:"hidden"}}>
                            <div style={{height:"100%",width:`${cpred.progress}%`,background:ccd?.color||"#3DD68C",borderRadius:2,transition:"width 0.5s"}}/>
                          </div>
                          <div style={{display:"flex",justifyContent:"space-between",fontSize:10}}>
                            <span style={{color:"#7A9BB5"}}>{cpred.progress}% grown</span>
                            <span style={{color:"#F5A623",fontWeight:700}}>⏳ ~{cpred.daysToHarvest}d</span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {selCrop&&pred&&cd&&(
                <div style={{borderTop:"1px solid rgba(255,255,255,0.08)",paddingTop:16,marginTop:14}}>
                  {/* Crop header */}
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
                    <div style={{width:46,height:46,borderRadius:13,background:`${cd.color}20`,border:`2px solid ${cd.color}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>{cd.emoji}</div>
                    <div>
                      <div style={{fontSize:17,fontWeight:900,color:"#E8EFF5"}}>{selCrop.name}</div>
                      <div style={{fontSize:11,color:"#7A9BB5"}}>📍 {selCrop.location} · Planted {selCrop.plantDate}</div>
                    </div>
                  </div>

                  {/* Harvest countdown banner */}
                  <div style={{borderRadius:14,padding:"16px",marginBottom:12,
                    background:pred.daysToHarvest===0?"linear-gradient(135deg,rgba(20,83,45,0.7),rgba(10,50,25,0.9))":"linear-gradient(135deg,rgba(245,166,35,0.2),rgba(245,166,35,0.1))",
                    border:`2px solid ${pred.daysToHarvest===0?"rgba(245,166,35,0.3)":"rgba(245,158,11,0.4)"}`}}>
                    <div style={{fontSize:13,fontWeight:700,color:pred.daysToHarvest===0?"#3DD68C":"#FFD166",marginBottom:4,letterSpacing:"0.04em",textTransform:"uppercase"}}>
                      {pred.daysToHarvest===0?"✅ Ready to Harvest!":"⏳ Harvest Countdown"}
                    </div>
                    <div style={{fontSize:36,fontWeight:900,color:pred.daysToHarvest===0?"#3DD68C":"#F5A623",lineHeight:1,marginBottom:6}}>
                      {pred.daysToHarvest===0?"Harvest Now":pred.daysToHarvest+" days"}
                    </div>
                    <div style={{fontSize:13,color:"#F5A623"}}>
                      Best time to harvest: <span style={{color:"#3DD68C",fontWeight:700}}>{fmtDate(pred.optS,mNames)}</span> – <span style={{color:"#3DD68C",fontWeight:700}}>{fmtDate(pred.optE,mNames)}</span>
                    </div>
                    {/* Progress bar */}
                    <div style={{marginTop:12}}>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#7A9BB5",marginBottom:4}}>
                        <span>Planted</span>
                        <span style={{color:cd.color,fontWeight:700}}>{pred.progress}% grown · {cd.stages[pred.stageIdx]} stage</span>
                        <span>Harvest</span>
                      </div>
                      <div style={{height:8,background:"rgba(61,214,140,0.1)",borderRadius:4,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${pred.progress}%`,background:`linear-gradient(90deg,${cd.color}80,${cd.color})`,borderRadius:4,transition:"width 0.6s"}}/>
                      </div>
                    </div>
                  </div>

                  {/* Date cards */}
                  <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12}}>
                    {[
                      {label:"Earliest",val:fmtDate(pred.minH,mNames),icon:"📅",c:"#60A5FA"},
                      {label:"Best Window",val:fmtDate(pred.optS,mNames),icon:"⭐",c:"#3DD68C"},
                      {label:"Latest",val:fmtDate(pred.maxH,mNames),icon:"📅",c:"#A78BFA"},
                    ].map((item,i)=>(
                      <div key={i} style={{background:"#142433",borderRadius:12,padding:"12px 8px",textAlign:"center",border:"1px solid rgba(255,255,255,0.06)"}}>
                        <div style={{fontSize:18,marginBottom:4}}>{item.icon}</div>
                        <div style={{fontSize:11,fontWeight:800,color:item.c,lineHeight:1.3}}>{item.val}</div>
                        <div style={{fontSize:9,color:"#7A9BB5",marginTop:3}}>{item.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Market peak */}
                  <div style={{marginBottom:12,padding:"10px 14px",borderRadius:10,
                    background:pred.isMarketPeak?"rgba(61,214,140,0.08)":"rgba(61,214,140,0.06)",
                    border:`1px solid ${pred.isMarketPeak?"rgba(61,214,140,0.18)":"rgba(61,214,140,0.1)"}`}}>
                    <div style={{fontSize:12,color:pred.isMarketPeak?"#3DD68C":"#7A9BB5",fontWeight:600}}>
                      {pred.isMarketPeak?"📈 Market Peak Season — Best prices expected at harvest!":"📊 Off-peak season — Consider cold storage for better prices"}
                    </div>
                  </div>

                  {/* Farmer tip */}
                  <div style={{background:"#142433",borderRadius:10,padding:"10px 14px",border:"1px solid rgba(255,255,255,0.05)"}}>
                    <div style={{fontSize:10,color:"#7A9BB5",fontWeight:700,marginBottom:4}}>💡 FARMER TIP</div>
                    <div style={{fontSize:12,color:"#F5A623",lineHeight:1.6}}>{cd.tips.en}</div>
                  </div>
                </div>
              )}
              </>
            )}
          </div>

          {/* ── Section 2: Photo Upload Analyzer ── */}
          <div style={{...S.card,marginTop:4,border:"1px solid rgba(74,222,128,0.12)"}}>
            <div style={{fontSize:14,fontWeight:800,color:"#E8EFF5",marginBottom:4}}>📸 Crop Photo Analyzer</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginBottom:14}}>Upload a photo of your crop — AI will detect its growth stage and tell you when to harvest</div>

            {/* Upload zone */}
            <label style={{display:"block",cursor:"pointer"}}>
              <input type="file" accept="image/*" style={{display:"none"}} onChange={handleImageUpload}/>
              <div style={{borderRadius:14,border:`2px dashed ${cropImageData?"#3DD68C":"rgba(61,214,140,0.18)"}`,
                padding:"20px 16px",textAlign:"center",background:"rgba(22,163,74,0.03)",
                transition:"all 0.2s",cursor:"pointer"}}>
                {cropImageData?(
                  <div>
                    <img src={cropImageData.preview} alt="crop"
                      style={{width:"100%",maxHeight:200,objectFit:"cover",borderRadius:10,marginBottom:10}}/>
                    <div style={{fontSize:12,color:"#3DD68C",fontWeight:700}}>✓ {cropImageData.name}</div>
                    <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Tap to change photo</div>
                  </div>
                ):(
                  <div>
                    <div style={{fontSize:40,marginBottom:8}}>📷</div>
                    <div style={{fontSize:14,fontWeight:700,color:"#7A9BB5",marginBottom:4}}>Tap to upload crop photo</div>
                    <div style={{fontSize:11,color:"#7A9BB5"}}>JPG, PNG — any crop photo works</div>
                  </div>
                )}
              </div>
            </label>

            {/* Analyze button */}
            {cropImageData&&!imageAnalyzing&&(
              <button onClick={analyzeImage}
                style={{...S.btn("green"),width:"100%",marginTop:12,fontSize:14,padding:"13px",
                  background:"linear-gradient(135deg,#16a34a,#4ade80)",color:"#000",fontWeight:800}}>
                🤖 Analyze Crop Stage & Harvest Date
              </button>
            )}

            {/* Loading */}
            {imageAnalyzing&&(
              <div style={{textAlign:"center",padding:"24px 0"}}>
                <div style={{fontSize:36,marginBottom:10,animation:"spin 1.5s linear infinite",display:"inline-block"}}>🔍</div>
                <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
                <div style={{fontSize:14,color:"#3DD68C",fontWeight:700}}>Analyzing your crop...</div>
                <div style={{fontSize:11,color:"#7A9BB5",marginTop:4}}>AI is detecting growth stage & harvest timing</div>
              </div>
            )}

            {/* Analysis Result */}
            {imageAnalysis&&!imageAnalysis.error&&(
              <div style={{marginTop:14,animation:"popIn 0.3s ease both"}}>
                <style>{`@keyframes popIn{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}}`}</style>

                {/* Stage Type Banner — Growing Stage vs Normal Stage */}
                <div style={{borderRadius:14,padding:"14px 16px",marginBottom:12,
                  background:imageAnalysis.stageType==="Normal Stage"
                    ?"linear-gradient(135deg,rgba(61,214,140,0.15),rgba(61,214,140,0.08))"
                    :"linear-gradient(135deg,rgba(96,165,250,0.12),rgba(96,165,250,0.06))",
                  border:`2px solid ${imageAnalysis.stageType==="Normal Stage"?"rgba(245,166,35,0.3)":"rgba(96,165,250,0.5)"}`,
                  display:"flex",alignItems:"center",gap:14}}>
                  <div style={{fontSize:44}}>{imageAnalysis.stageEmoji||"🌿"}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",
                      color:imageAnalysis.stageType==="Normal Stage"?"#3DD68C":"#93c5fd",marginBottom:4}}>
                      Stage Detected
                    </div>
                    <div style={{fontSize:22,fontWeight:900,color:"#E8EFF5",lineHeight:1.1,marginBottom:4}}>
                      {imageAnalysis.stageType||imageAnalysis.growthStage}
                    </div>
                    <div style={{fontSize:13,color:imageAnalysis.stageType==="Normal Stage"?"#3DD68C":"#60A5FA",fontWeight:700}}>
                      {imageAnalysis.growthStage}
                    </div>
                  </div>
                  <div style={{textAlign:"center",background:"rgba(61,214,140,0.1)",borderRadius:10,padding:"8px 12px",minWidth:54}}>
                    <div style={{fontSize:20,fontWeight:900,color:imageAnalysis.healthColor||"#3DD68C"}}>{imageAnalysis.confidence}%</div>
                    <div style={{fontSize:9,color:"#7A9BB5"}}>Confidence</div>
                  </div>
                </div>

                {/* Stage description */}
                {imageAnalysis.stageDescription&&(
                  <div style={{marginBottom:12,padding:"10px 14px",borderRadius:10,
                    background:"#142433",border:"1px solid rgba(255,255,255,0.07)",
                    fontSize:12,color:"#F5A623",lineHeight:1.6}}>
                    ℹ️ {imageAnalysis.stageDescription}
                  </div>
                )}

                {/* Crop name row */}
                <div style={{marginBottom:12,padding:"10px 14px",borderRadius:10,
                  background:"#142433",border:"1px solid rgba(255,255,255,0.06)",
                  display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <div>
                    <div style={{fontSize:11,color:"#7A9BB5",fontWeight:700,marginBottom:2}}>CROP IDENTIFIED</div>
                    <div style={{fontSize:16,fontWeight:800,color:"#E8EFF5"}}>{imageAnalysis.cropName}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:11,color:"#7A9BB5",fontWeight:700,marginBottom:2}}>HEALTH</div>
                    <div style={{fontSize:14,fontWeight:900,color:imageAnalysis.healthColor||"#3DD68C"}}>{imageAnalysis.healthStatus}</div>
                  </div>
                </div>

                {/* Harvest status */}
                <div style={{borderRadius:12,padding:"14px",marginBottom:12,
                  background:imageAnalysis.harvestReady?"rgba(61,214,140,0.1)":"#FEFCE8",
                  border:`2px solid ${imageAnalysis.harvestReady?"rgba(245,166,35,0.25)":"rgba(245,166,35,0.35)"}`}}>
                  <div style={{fontSize:15,fontWeight:900,color:imageAnalysis.harvestReady?"#3DD68C":"#F5A623",marginBottom:6}}>
                    {imageAnalysis.harvestReady?"✅ Ready to Harvest Now!":"⏳ Not Ready Yet — Keep Growing"}
                  </div>
                  <div style={{fontSize:13,color:"#F5A623",lineHeight:1.5}}>
                    {imageAnalysis.harvestReady
                      ?"Your crop looks mature and ready for harvest. Act soon to get best quality."
                      :`Estimated harvest: ${imageAnalysis.harvestDate} (~${imageAnalysis.daysToHarvest} days away)`}
                  </div>
                  {!imageAnalysis.harvestReady&&(
                    <div style={{marginTop:10,display:"flex",alignItems:"center",gap:8}}>
                      <div style={{flex:1,height:7,background:"rgba(61,214,140,0.1)",borderRadius:4,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:4,
                          background:"linear-gradient(90deg,#f59e0b,#4ade80)",
                          width:`${Math.max(5,100-Math.min(100,(imageAnalysis.daysToHarvest||30)/90*100))}%`}}/>
                      </div>
                      <span style={{fontSize:11,color:"#F5A623",fontWeight:700,whiteSpace:"nowrap"}}>{imageAnalysis.daysToHarvest}d left</span>
                    </div>
                  )}
                </div>

                {/* Observations */}
                {imageAnalysis.observations?.length>0&&(
                  <div style={{background:"#142433",borderRadius:12,padding:"12px 14px",marginBottom:12,border:"1px solid rgba(255,255,255,0.05)"}}>
                    <div style={{fontSize:11,color:"#7A9BB5",fontWeight:700,marginBottom:8}}>🔬 AI OBSERVATIONS</div>
                    {imageAnalysis.observations.map((obs,i)=>(
                      <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<imageAnalysis.observations.length-1?6:0}}>
                        <span style={{color:"#3DD68C",fontSize:12,marginTop:1}}>•</span>
                        <span style={{fontSize:12,color:"#F5A623",lineHeight:1.5}}>{obs}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recommendation */}
                {imageAnalysis.recommendation&&(
                  <div style={{background:"linear-gradient(135deg,#E8F7E9,#D4EDDA)",borderRadius:12,padding:"12px 14px",border:"1px solid rgba(74,222,128,0.2)"}}>
                    <div style={{fontSize:11,color:"#3DD68C",fontWeight:700,marginBottom:4}}>✅ WHAT TO DO NOW</div>
                    <div style={{fontSize:13,color:"#E8EFF5",lineHeight:1.5,fontWeight:500}}>{imageAnalysis.recommendation}</div>
                  </div>
                )}

                {/* Retry button */}
                <button onClick={()=>{setCropImageData(null);setImageAnalysis(null);}}
                  style={{...S.btn("",true),width:"100%",marginTop:12,fontSize:12}}>
                  📷 Analyze Another Photo
                </button>
              </div>
            )}

            {/* Error state */}
            {imageAnalysis?.error&&(
              <div style={{marginTop:12,background:"rgba(224,82,82,0.12)",borderRadius:12,padding:"12px 14px",border:"1px solid rgba(239,68,68,0.3)"}}>
                <div style={{color:"rgba(224,82,82,0.3)",fontSize:13,fontWeight:700}}>⚠️ {imageAnalysis.message}</div>
                <button onClick={analyzeImage} style={{...S.btn("",true),marginTop:8,fontSize:12}}>Try Again</button>
              </div>
            )}
          </div>
        </div>
      );
    }

    if(activeTab==="logistics") {
      const myLogisticsReqs=storageRequests.filter(r=>r.farmerId===user?.id);

      // Get farmer's crop locations to rank nearby storage
      const cropLocs = myCrops.map(c=>c.location||"").filter(Boolean);
      // Simple proximity: storage location matches any word in farmer's crop location
      const scoreStorage = (st) => {
        if(cropLocs.length===0) return 0;
        return cropLocs.reduce((score, loc)=>{
          const locWords = loc.toLowerCase().split(/[\s,]+/);
          const stWords = st.location.toLowerCase().split(/[\s,]+/);
          return score + locWords.filter(w=>w.length>2&&stWords.some(sw=>sw.includes(w)||w.includes(sw))).length;
        }, 0);
      };
      const sortedStorage = [...myStorage].sort((a,b)=>scoreStorage(b)-scoreStorage(a));
      const nearestCropLoc = cropLocs[0] || null;

      return (
        <div>
          <div style={S.h1}>🚛 {t.logistics}</div>
          <div style={S.sub}>Cold storage options near your crop locations</div>

          {/* Location context banner */}
          {nearestCropLoc&&(
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14,padding:"10px 14px",borderRadius:12,background:"rgba(96,165,250,0.07)",border:"1px solid rgba(96,165,250,0.2)"}}>
              <span style={{fontSize:16}}>📍</span>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:800,color:"#60A5FA",letterSpacing:"0.06em"}}>YOUR CROP LOCATIONS</div>
                <div style={{fontSize:12,color:"#E8EFF5",marginTop:1}}>{cropLocs.join(" · ")} — showing nearest storage first</div>
              </div>
            </div>
          )}

          {/* My requests status tracker */}
          {myLogisticsReqs.length>0&&(
            <div style={{...S.card,marginBottom:14,border:"1px solid rgba(96,165,250,0.2)"}}>
              <div style={{fontSize:13,fontWeight:800,color:"#F5A623",marginBottom:12,letterSpacing:"0.04em",textTransform:"uppercase"}}>📋 My Logistics Status</div>
              {myLogisticsReqs.map(r=>{
                const transReq=transportRequests.find(tr=>tr.storageReqId===r.id);
                const storageColor=r.status==="accepted"?"#3DD68C":r.status==="denied"?"#E05252":"#F5A623";
                const transColor=!transReq?"#7A9BB5":transReq.status==="accepted"?"#3DD68C":transReq.status==="declined"?"#E05252":"#F5A623";
                // Find which crop this relates to
                const relatedCrop = myCrops.find(c=>c.name===r.cropType);
                return (
                  <div key={r.id} style={{background:"#142433",borderRadius:14,padding:"14px",marginBottom:10,border:`1px solid ${r.status==="accepted"&&transReq?.status==="accepted"?"rgba(61,214,140,0.25)":"rgba(245,166,35,0.12)"}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                      <div>
                        <div style={{fontWeight:900,color:"#E8EFF5"}}>🏭 {r.storageName}</div>
                        {relatedCrop?.location&&<div style={{fontSize:10,color:"#60A5FA",marginTop:2}}>📍 Crop at: {relatedCrop.location}</div>}
                      </div>
                      <div style={{fontSize:11,color:"#7A9BB5"}}>{r.cropType} · {r.tons}t</div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:0,marginBottom:12}}>
                      <div style={{flex:1,textAlign:"center"}}>
                        <div style={{width:36,height:36,borderRadius:"50%",background:r.status==="accepted"?"rgba(61,214,140,0.2)":r.status==="denied"?"rgba(224,82,82,0.2)":"rgba(245,166,35,0.15)",border:`2px solid ${storageColor}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 4px",fontSize:16}}>
                          {r.status==="accepted"?"✅":r.status==="denied"?"❌":"⏳"}
                        </div>
                        <div style={{fontSize:10,fontWeight:700,color:storageColor}}>STORAGE</div>
                        <div style={{fontSize:9,color:"#7A9BB5",marginTop:1}}>{r.status==="accepted"?"Accepted":r.status==="denied"?"Denied":"Pending"}</div>
                      </div>
                      <div style={{width:32,height:2,background:r.status==="accepted"?"rgba(61,214,140,0.4)":"rgba(255,255,255,0.08)",flexShrink:0}}/>
                      <div style={{flex:1,textAlign:"center"}}>
                        <div style={{width:36,height:36,borderRadius:"50%",background:!transReq?"rgba(122,155,181,0.1)":transReq.status==="accepted"?"rgba(61,214,140,0.2)":transReq.status==="declined"?"rgba(224,82,82,0.2)":"rgba(245,166,35,0.15)",border:`2px solid ${transColor}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 4px",fontSize:16}}>
                          {!transReq?"🚛":transReq.status==="accepted"?"✅":transReq.status==="declined"?"❌":"⏳"}
                        </div>
                        <div style={{fontSize:10,fontWeight:700,color:transColor}}>TRANSPORT</div>
                        <div style={{fontSize:9,color:"#7A9BB5",marginTop:1}}>{!transReq?"Waiting...":transReq.status==="accepted"?"Accepted":transReq.status==="declined"?"Declined":"Pending"}</div>
                      </div>
                      <div style={{width:32,height:2,background:transReq?.status==="accepted"?"rgba(61,214,140,0.4)":"rgba(255,255,255,0.08)",flexShrink:0}}/>
                      <div style={{flex:1,textAlign:"center"}}>
                        <div style={{width:36,height:36,borderRadius:"50%",background:r.status==="accepted"&&transReq?.status==="accepted"?"rgba(61,214,140,0.25)":"rgba(122,155,181,0.08)",border:`2px solid ${r.status==="accepted"&&transReq?.status==="accepted"?"#3DD68C":"rgba(122,155,181,0.3)"}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 4px",fontSize:16}}>
                          {r.status==="accepted"&&transReq?.status==="accepted"?"🎉":"🏁"}
                        </div>
                        <div style={{fontSize:10,fontWeight:700,color:r.status==="accepted"&&transReq?.status==="accepted"?"#3DD68C":"#7A9BB5"}}>COMPLETE</div>
                        <div style={{fontSize:9,color:"#7A9BB5",marginTop:1}}>{r.status==="accepted"&&transReq?.status==="accepted"?"All set!":"Pending"}</div>
                      </div>
                    </div>
                    <div style={{fontSize:11,color:"#7A9BB5",borderTop:"1px solid rgba(255,255,255,0.05)",paddingTop:8,display:"flex",justifyContent:"space-between"}}>
                      <span>📅 {r.fromDate} → {r.toDate}</span>
                      <span style={{color:"#F5A623",fontWeight:700}}>Rs{r.costPerDay*r.tons*Math.max(1,Math.round((new Date(r.toDate)-new Date(r.fromDate))/86400000))} est.</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Storage facilities — sorted by proximity to farmer's crops */}
          {sortedStorage.map((st,idx)=>{
            const isExpanded=expandedStorage===st.id;
            const form=storageBookingForm[st.id]||{};
            const proximity=scoreStorage(st);
            const isNearest=idx===0&&proximity>0;
            // Which of farmer's crops are near this storage?
            const nearbyCrops=myCrops.filter(c=>{
              const locWords=(c.location||"").toLowerCase().split(/[\s,]+/);
              const stWords=st.location.toLowerCase().split(/[\s,]+/);
              return locWords.some(w=>w.length>2&&stWords.some(sw=>sw.includes(w)||w.includes(sw)));
            });
            return (
              <div key={st.id} style={{...S.cropCard,border:`1.5px solid ${isNearest?"rgba(61,214,140,0.35)":"rgba(255,255,255,0.06)"}`,marginBottom:12,position:"relative"}}>
                {isNearest&&(
                  <div style={{position:"absolute",top:-10,left:14,background:"linear-gradient(135deg,#3DD68C,#27B872)",borderRadius:20,padding:"2px 10px",fontSize:10,fontWeight:800,color:"#1A2E40"}}>
                    📍 NEAREST TO YOUR CROPS
                  </div>
                )}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10,marginTop:isNearest?8:0}}>
                  <div>
                    <div style={{fontWeight:800,fontSize:15,color:"#E8EFF5"}}>🏭 {st.name}</div>
                    <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>📍 {st.location}</div>
                    {nearbyCrops.length>0&&(
                      <div style={{fontSize:10,color:"#3DD68C",marginTop:3}}>
                        🌾 Near your: {nearbyCrops.map(c=>c.name).join(", ")} ({nearbyCrops[0].location})
                      </div>
                    )}
                  </div>
                  <span style={S.badge("blue")}>Rs{st.costPerDay}/ton/day</span>
                </div>
                <div style={{display:"flex",gap:10,marginBottom:10}}>
                  <div style={{flex:1,background:"rgba(61,214,140,0.08)",borderRadius:8,padding:"8px 12px",textAlign:"center"}}>
                    <div style={{fontSize:14,fontWeight:800,color:"#3DD68C"}}>{st.available}t</div>
                    <div style={{fontSize:10,color:"#7A9BB5"}}>Available</div>
                  </div>
                  <div style={{flex:1,background:"rgba(96,165,250,0.08)",borderRadius:8,padding:"8px 12px",textAlign:"center"}}>
                    <div style={{fontSize:14,fontWeight:800,color:"#60A5FA"}}>{st.totalCap}t</div>
                    <div style={{fontSize:10,color:"#7A9BB5"}}>Total Cap</div>
                  </div>
                  <div style={{flex:1,background:"rgba(245,166,35,0.08)",borderRadius:8,padding:"8px 12px",textAlign:"center"}}>
                    <div style={{fontSize:14,fontWeight:800,color:"#F5A623"}}>{Math.round((st.available/st.totalCap)*100)}%</div>
                    <div style={{fontSize:10,color:"#7A9BB5"}}>Free</div>
                  </div>
                </div>
                <div style={{height:5,background:"rgba(61,214,140,0.1)",borderRadius:3,overflow:"hidden",marginBottom:10}}>
                  <div style={{height:"100%",background:isNearest?"#3DD68C":"#60A5FA",width:`${(st.available/st.totalCap)*100}%`,borderRadius:3}}/>
                </div>
                <button style={{...S.btn(isExpanded?"":isNearest?"green":"",true),width:"100%",fontSize:13}}
                  onClick={()=>setExpandedStorage(isExpanded?null:st.id)}>
                  {isExpanded?"✕ Cancel":"📦 Book This Storage"}
                </button>
                {isExpanded&&(
                  <div style={{marginTop:12,padding:"14px",background:"#0E1F2B",borderRadius:12,border:"1px solid rgba(74,222,128,0.15)"}}>
                    <div style={{fontSize:12,fontWeight:800,color:"#3DD68C",marginBottom:12}}>📋 Storage Booking Details</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
                      <div>
                        <label style={S.lbl}>🌾 Crop Type</label>
                        <select style={{...S.inp,fontSize:13}} value={form.cropType||""} onChange={e=>setStorageBookingForm(p=>({...p,[st.id]:{...p[st.id],cropType:e.target.value}}))}>
                          <option value="">Select crop</option>
                          {/* Pre-fill with farmer's own crops */}
                          {myCrops.length>0&&<optgroup label="Your Crops">{myCrops.map(c=><option key={c.id} value={c.name}>{CROP_DATA[c.name]?.emoji} {c.name} ({c.location})</option>)}</optgroup>}
                          <optgroup label="Other">{Object.keys(CROP_DATA).filter(c=>!myCrops.some(mc=>mc.name===c)).map(c=><option key={c} value={c}>{CROP_DATA[c].emoji} {c}</option>)}</optgroup>
                        </select>
                      </div>
                      <div>
                        <label style={S.lbl}>⚖️ Quantity (tons)</label>
                        <input style={{...S.inp,fontSize:13}} type="number" placeholder="e.g. 5" value={form.tons||""} onChange={e=>setStorageBookingForm(p=>({...p,[st.id]:{...p[st.id],tons:e.target.value}}))}/>
                      </div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
                      <div>
                        <label style={S.lbl}>📅 From Date</label>
                        <input style={{...S.inp,fontSize:13}} type="date" value={form.fromDate||""} onChange={e=>setStorageBookingForm(p=>({...p,[st.id]:{...p[st.id],fromDate:e.target.value}}))}/>
                      </div>
                      <div>
                        <label style={S.lbl}>📅 To Date</label>
                        <input style={{...S.inp,fontSize:13}} type="date" value={form.toDate||""} onChange={e=>setStorageBookingForm(p=>({...p,[st.id]:{...p[st.id],toDate:e.target.value}}))}/>
                      </div>
                    </div>
                    {form.tons&&form.fromDate&&form.toDate&&(
                      <div style={{marginBottom:12,padding:"8px 12px",borderRadius:8,background:"rgba(61,214,140,0.08)",border:"1px solid rgba(74,222,128,0.15)",fontSize:12,color:"#3DD68C"}}>
                        💰 Estimated cost: Rs{st.costPerDay} × {form.tons}t × {Math.max(1,Math.round((new Date(form.toDate)-new Date(form.fromDate))/86400000))} days = <strong>Rs{st.costPerDay*Number(form.tons)*Math.max(1,Math.round((new Date(form.toDate)-new Date(form.fromDate))/86400000))}</strong>
                      </div>
                    )}
                    <button style={{...S.btn("green"),width:"100%",fontSize:14}} onClick={()=>handleStorageRequest(st.id)}>
                      📤 Send Storage Request
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    return <div style={{color:"#7A9BB5",padding:20,textAlign:"center"}}>Coming soon...</div>;
  };

  // ── Buyer ──────────────────────────────────────────────────────────────────
  const renderBuyer=()=>{
    if(activeTab==="prices") return renderPrices();
    if(activeTab==="dashboard") {
      return (
        <div>
          <div style={{marginBottom:20}}>
            <div style={{color:"#7A9BB5",fontSize:14}}>👋 {t.welcomeBack},</div>
            <div style={{fontSize:26,fontWeight:900,color:"#E8EFF5"}}>{user.name}</div>
            <div style={{fontSize:13,color:"#60A5FA",marginTop:4}}>🛒 Buyer Dashboard</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:20}}>
            {[
              {num:crops.filter(c=>c.status==="available").length,label:"Available Crops",icon:"🌾",color:"#3DD68C",to:"browse"},
              {num:myBids.length,label:"Total Orders",icon:"📦",color:"#60A5FA",to:"orders"},
              {num:myBids.filter(b=>b.status==="confirmed").length,label:"Confirmed",icon:"✅",color:"#3DD68C",to:"orders"},
              {num:myBids.filter(b=>b.status==="pending").length,label:"Pending",icon:"⏳",color:"#F5A623",to:"orders"},
            ].map((s,i)=>(
              <div key={i} style={{...S.stat,cursor:s.to?"pointer":"default",border:`1px solid ${s.color}18`}} onClick={()=>s.to&&setActiveTab(s.to)}>
                <div style={{fontSize:28,marginBottom:6}}>{s.icon}</div>
                <div style={{...S.statN,color:s.color}}>{s.num}</div>
                <div style={S.statL}>{s.label}{s.to&&<span style={{color:s.color,marginLeft:5}}>→</span>}</div>
              </div>
            ))}
          </div>
          <div style={{...S.card,cursor:"pointer",background:"linear-gradient(135deg,rgba(30,58,138,0.35),rgba(15,30,80,0.6))",border:"1px solid rgba(96,165,250,0.15)"}} onClick={()=>setActiveTab("browse")}>
            <div style={{fontSize:28,marginBottom:8}}>🌾</div>
            <div style={{fontSize:15,fontWeight:800,color:"#60A5FA"}}>Browse Available Crops</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>Find fresh produce direct from farmers →</div>
          </div>
          <div style={{...S.card,cursor:"pointer",background:"linear-gradient(135deg,rgba(30,58,138,0.35),rgba(15,30,80,0.6))",border:"1px solid rgba(61,214,140,0.15)"}} onClick={()=>setActiveTab("orders")}>
            <div style={{fontSize:28,marginBottom:8}}>📦</div>
            <div style={{fontSize:15,fontWeight:800,color:"#3DD68C"}}>Track My Orders</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>Buyer → Farmer → Transporter pipeline →</div>
          </div>
        </div>
      );
    }
    if(activeTab==="browse") {
      const avail=crops.filter(c=>c.status==="available");
      return (
        <div>
          <div style={S.h1}>🌾 {t.browsecrops}</div>
          <div style={S.sub}>Bid directly with farmers — no middlemen</div>
          {avail.map(crop=>{
            const cd=CROP_DATA[crop.name];
            const mp=MARKET_PRICES[crop.name];
            const pred=predictHarvest(crop.name,crop.plantDate);
            const existingBids=bookings.filter(b=>b.cropId===crop.id);
            return (
              <div key={crop.id} style={{...S.cropCard,borderLeft:`3px solid ${cd?.color||"#3DD68C"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:44,height:44,borderRadius:12,background:cropBg(crop.name),display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{cd?.emoji||"🌿"}</div>
                    <div>
                      <div style={{fontWeight:800,fontSize:16,color:"#E8EFF5"}}>{crop.name}</div>
                      <div style={{fontSize:12,color:"#7A9BB5"}}>👨‍🌾 {crop.farmerName} · 📍 {crop.location}</div>
                    </div>
                  </div>
                  <span style={S.badge("green")}>Available</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
                  {[
                    {label:"Qty",val:`${crop.qty} kg`},
                    {label:"Asking",val:`Rs${crop.price}/kg`,c:"#3DD68C"},
                    {label:"Market",val:mp?`Rs${mp.wholesale}/kg`:"—",c:"#F5A623"},
                  ].map((item,i)=>(
                    <div key={i} style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                      <div style={{fontSize:13,fontWeight:800,color:item.c||"#E8EFF5"}}>{item.val}</div>
                      <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>{item.label}</div>
                    </div>
                  ))}
                </div>
                {pred&&(
                  <div style={{fontSize:11,color:"#3DD68C",background:"rgba(61,214,140,0.06)",borderRadius:8,padding:"7px 12px",marginBottom:10,border:"1px solid rgba(74,222,128,0.12)"}}>
                    🤖 AI Harvest: ~{pred.daysToHarvest} days · {cd?.stages[pred.stageIdx]} stage
                  </div>
                )}
                {existingBids.length>0&&<div style={{fontSize:11,color:"#7A9BB5",marginBottom:8}}>🏆 {existingBids.length} competing bid{existingBids.length>1?"s":""}</div>}
                <button style={{...S.btn("blue",true),width:"100%"}} onClick={()=>setModal({type:"bid",crop})}>🛒 {t.bookCrop}</button>
              </div>
            );
          })}
        </div>
      );
    }
    if(activeTab==="myBids"||activeTab==="orders") {
      // For each of my bids, find the matching transport job (if farmer accepted)
      const getBidPipeline=(bid)=>{
        const booking=bid;
        const transJob=transport.find(j=>j.source==="booking"&&j.bookingId===bid.id);
        const farmerAccepted=booking.status==="confirmed";
        const farmerRejected=booking.status==="rejected"; // only explicit decline by farmer
        const cropBooked=booking.status==="not_selected"; // farmer chose another buyer
        const transAccepted=transJob&&transJob.status==="accepted";
        return {booking,transJob,farmerAccepted,farmerRejected,cropBooked,transAccepted};
      };

      return (
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <div style={S.h1}>📦 My Orders</div>
            <div style={{display:"flex",alignItems:"center",gap:5,background:"rgba(61,214,140,0.1)",border:"1px solid rgba(61,214,140,0.3)",borderRadius:20,padding:"3px 10px"}}>
              <div style={{width:7,height:7,borderRadius:"50%",background:"#3DD68C",animation:"livePulse 1.4s infinite"}}/>
              <span style={{fontSize:10,fontWeight:800,color:"#3DD68C",letterSpacing:"0.06em"}}>LIVE</span>
            </div>
          </div>
          <style>{`@keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.4;transform:scale(1.3)}}`}</style>
          <div style={S.sub}>Track every step — Buyer → Farmer → Delivery</div>
          {myBids.length===0?(
            <div style={{...S.card,textAlign:"center",padding:40}}>
              <div style={{fontSize:40,marginBottom:12}}>📭</div>
              <div style={{color:"#7A9BB5",fontWeight:700}}>{t.noBids}</div>
              <button style={{...S.btn("blue",true),marginTop:14}} onClick={()=>setActiveTab("browse")}>Browse Crops →</button>
            </div>
          ):myBids.map(b=>{
            const {booking,transJob,farmerAccepted,farmerRejected,cropBooked,transAccepted}=getBidPipeline(b);
            const cd=CROP_DATA[b.cropName];
            // Overall status
            const isDelivered=deliveredBookings.has(b.id);
            const overallStatus=farmerRejected?"rejected":cropBooked?"not_selected":isDelivered?"delivered":transAccepted?"in-transit":farmerAccepted?"confirmed":"pending";
            const statusColor={"rejected":"#E05252","not_selected":"#7A9BB5","delivered":"#3DD68C","in-transit":"#3DD68C","confirmed":"#60A5FA","pending":"#F5A623"}[overallStatus];
            const statusLabel={"rejected":"❌ Declined","not_selected":"🔒 Crop Sold","delivered":"✅ Delivered","in-transit":"🚛 In Transit","confirmed":"✅ Confirmed","pending":"⏳ Pending"}[overallStatus];
            return (
              <div key={b.id} style={{...S.cropCard,border:`1.5px solid ${statusColor}30`,marginBottom:16}}>
                {/* Header */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:44,height:44,borderRadius:12,background:`${cd?.color||"#3DD68C"}18`,border:`1px solid ${cd?.color||"#3DD68C"}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{cd?.emoji||"🌾"}</div>
                    <div>
                      <div style={{fontWeight:900,fontSize:16,color:"#E8EFF5"}}>{b.cropName}</div>
                      <div style={{fontSize:12,color:"#7A9BB5"}}>{b.qty}kg · Rs{b.price}/kg · 📅 {b.pickupDate}</div>
                    </div>
                  </div>
                  <span style={{...S.badge(overallStatus==="pending"?"yellow":overallStatus==="confirmed"||overallStatus==="in-transit"?"green":overallStatus==="not_selected"?"":"red"),fontSize:12}}>{statusLabel}</span>
                </div>

                {/* Detail cards */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:farmerAccepted?12:0}}>
                  <div style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                    <div style={{fontSize:13,fontWeight:800,color:"#3DD68C"}}>Rs{b.price}/kg</div>
                    <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>Your Offer</div>
                  </div>
                  <div style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                    <div style={{fontSize:13,fontWeight:800,color:"#60A5FA"}}>{b.qty} kg</div>
                    <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>Quantity</div>
                  </div>
                  <div style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                    <div style={{fontSize:13,fontWeight:800,color:"#F5A623"}}>Rs{(b.price*b.qty).toLocaleString()}</div>
                    <div style={{fontSize:10,color:"#7A9BB5",marginTop:2}}>Total Value</div>
                  </div>
                </div>

                {/* Browse more if rejected or not selected */}
                {(farmerRejected||cropBooked)&&(
                  <div style={{marginTop:10,textAlign:"center"}}>
                    <button style={{...S.btn("",true),fontSize:12}} onClick={()=>setActiveTab("browse")}>Browse other crops →</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }
    return <div style={{color:"#7A9BB5",padding:20,textAlign:"center"}}>Coming soon...</div>;
  };

  // ── Transport ──────────────────────────────────────────────────────────────
  // Helper: find nearest known city from a freeform location string
  const nearestCity=(loc)=>{
    if(!loc) return null;
    const l=loc.toLowerCase();
    return Object.entries(CITY_COORDS).find(([k])=>l.includes(k.toLowerCase().split(",")[0]))||
           Object.entries(CITY_COORDS).find(([k])=>k.toLowerCase().split(",")[0].split(" ").some(w=>l.includes(w)))||null;
  };
  // Get km between two location strings (freeform or exact key)
  const getDistKm=(from,to)=>{
    const fExact=CITY_COORDS[from], tExact=CITY_COORDS[to];
    if(fExact&&tExact) return calcDistance(from,to);
    const fNear=fExact||nearestCity(from)?.[1], tNear=tExact||nearestCity(to)?.[1];
    if(!fNear||!tNear) return null;
    return Math.round(haversineKm(fNear.lat,fNear.lng,tNear.lat,tNear.lng)*1.35);
  };

  const renderTransportJobCard=(job,showAccept=true)=>{
    const distKm=getDistKm(job.pickupFrom,job.deliverTo);
    const travelTime=estTravelTime(distKm);
    const fuelCost=distKm?Math.round(distKm*3.2):null;
    const fromCoord=CITY_COORDS[job.pickupFrom]||nearestCity(job.pickupFrom)?.[1];
    const toCoord=CITY_COORDS[job.deliverTo]||nearestCity(job.deliverTo)?.[1];
    const fromLabel=fromCoord?.label||job.pickupFrom?.split(",")[0]||"Pickup";
    const toLabel=toCoord?.label||job.deliverTo?.split(",")[0]||"Delivery";

    return (
      <div key={job.id} style={{...S.cropCard,border:"1.5px solid rgba(61,214,140,0.3)",marginBottom:14}}>
        {/* Title row */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div>
            <div style={{fontWeight:900,fontSize:15,color:"#E8EFF5"}}>{CROP_DATA[job.crop]?.emoji||"🌾"} {job.crop} · {job.qty} kg</div>
            <div style={{fontSize:11,color:"#7A9BB5",marginTop:3}}>📅 Pickup by {job.date}</div>
          </div>
          <span style={S.badge("green")}>🟢 Open</span>
        </div>

        {/* Animated route SVG */}
        <div style={{background:"rgba(10,28,42,0.6)",borderRadius:12,padding:"12px 14px",marginBottom:12,border:"1px solid rgba(61,214,140,0.12)"}}>
          <svg viewBox="0 0 300 72" style={{width:"100%",display:"block",marginBottom:8}}>
            <path d="M 36 36 Q 150 10 264 36" fill="none" stroke="rgba(61,214,140,0.15)" strokeWidth="8"/>
            <path d="M 36 36 Q 150 10 264 36" fill="none" stroke="#3DD68C" strokeWidth="2.5" strokeDasharray="7,4"/>
            <circle r="5" fill="#FFD166"><animateMotion dur="2.8s" repeatCount="indefinite" path="M 36 36 Q 150 10 264 36"/></circle>
            {/* From pin */}
            <circle cx="36" cy="36" r="13" fill="#F5A623" opacity="0.95"/>
            <text x="36" y="41" textAnchor="middle" fontSize="13">🌾</text>
            <text x="36" y="58" textAnchor="middle" fontSize="8.5" fill="#F5A623" fontWeight="800">{fromLabel.slice(0,8)}</text>
            {/* To pin */}
            <circle cx="264" cy="36" r="13" fill="#3DD68C" opacity="0.95"/>
            <text x="264" y="41" textAnchor="middle" fontSize="13">🏪</text>
            <text x="264" y="58" textAnchor="middle" fontSize="8.5" fill="#3DD68C" fontWeight="800">{toLabel.slice(0,8)}</text>
            {/* Distance pill */}
            {distKm&&<>
              <rect x="126" y="3" width="48" height="16" rx="8" fill="#0E1F2B" stroke="#3DD68C" strokeWidth="1.2"/>
              <text x="150" y="15" textAnchor="middle" fontSize="9.5" fill="#3DD68C" fontWeight="900">{distKm} km</text>
            </>}
          </svg>

          {/* Location text rows */}
          <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:8,alignItems:"center"}}>
            <div>
              <div style={{fontSize:9,color:"#7A9BB5",fontWeight:700,letterSpacing:"0.07em",marginBottom:4}}>📍 PICKUP FROM</div>
              <div style={{fontSize:13,fontWeight:800,color:"#E8EFF5",lineHeight:1.3}}>{job.pickupFrom}</div>
            </div>
            <div style={{textAlign:"center"}}>
              <div style={{color:"#3DD68C",fontSize:20,lineHeight:1}}>→</div>
              {distKm&&<div style={{fontSize:10,color:"#3DD68C",fontWeight:800,marginTop:2}}>{distKm} km</div>}
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:9,color:"#7A9BB5",fontWeight:700,letterSpacing:"0.07em",marginBottom:4}}>🛒 DELIVER TO</div>
              <div style={{fontSize:13,fontWeight:800,color:"#E8EFF5",lineHeight:1.3}}>{job.deliverTo}</div>
            </div>
          </div>
        </div>

        {/* Stats: distance · time · fuel */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
          {[
            {icon:"📏",label:"Distance",val:distKm?`${distKm} km`:"—",color:"#3DD68C"},
            {icon:"⏱️",label:"Travel Time",val:travelTime,color:"#60A5FA"},
            {icon:"⛽",label:"Est. Fuel",val:fuelCost?`Rs ${fuelCost}`:"—",color:"#F5A623"},
          ].map((s,i)=>(
            <div key={i} style={{background:"rgba(14,31,43,0.9)",borderRadius:10,padding:"10px 6px",textAlign:"center",border:"1px solid rgba(255,255,255,0.05)"}}>
              <div style={{fontSize:18,marginBottom:3}}>{s.icon}</div>
              <div style={{fontSize:13,fontWeight:900,color:s.color}}>{s.val}</div>
              <div style={{fontSize:9,color:"#7A9BB5",marginTop:2,fontWeight:600,letterSpacing:"0.04em"}}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Who */}
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:showAccept?12:0}}>
          {job.farmerName&&<span style={{...S.badge("green"),fontSize:11}}>👨‍🌾 {job.farmerName}</span>}
          {job.buyerName&&<span style={{...S.badge("blue"),fontSize:11}}>🛒 {job.buyerName}</span>}
          <span style={{...S.badge("yellow"),fontSize:11}}>📦 {job.qty} kg</span>
        </div>

        {showAccept&&<button style={{...S.btn("green",true),width:"100%",padding:"11px",fontSize:14}} onClick={()=>handleAcceptJob(job.id)}>✓ Accept This Job</button>}
      </div>
    );
  };

  const renderTransport=()=>{
    const pendingTransReqs=transportRequests.filter(r=>r.status==="pending");
    const allJobs=transport; // show ALL jobs including seed ones
    const openJobs=allJobs.filter(j=>j.status==="open");
    const acceptedJobs=allJobs.filter(j=>j.status==="accepted");

    if(activeTab==="dashboard") return (
      <div>
        <div style={{marginBottom:20}}>
          <div style={{color:"#7A9BB5",fontSize:14}}>👋 {t.welcomeBack},</div>
          <div style={{fontSize:26,fontWeight:900,color:"#E8EFF5"}}>{user.name}</div>
          <div style={{fontSize:13,color:"#F5A623",marginTop:4}}>🚛 Transport Dashboard</div>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20}}>
          <div style={{...S.stat,cursor:"pointer",border:`1.5px solid ${openJobs.length>0?"rgba(61,214,140,0.4)":"rgba(61,214,140,0.1)"}`}} onClick={()=>setActiveTab("jobs")}>
            <div style={{fontSize:26,marginBottom:6}}>🚛</div>
            <div style={{...S.statN,color:"#3DD68C",fontSize:28}}>{openJobs.length}</div>
            <div style={S.statL}>Open Jobs <span style={{color:"#3DD68C"}}>→</span></div>
          </div>
          <div style={{...S.stat,cursor:"pointer",border:`1.5px solid ${pendingTransReqs.length>0?"rgba(245,166,35,0.4)":"rgba(245,166,35,0.1)"}`}} onClick={()=>setActiveTab("routes")}>
            <div style={{fontSize:26,marginBottom:6}}>🏭</div>
            <div style={{...S.statN,color:"#F5A623",fontSize:28}}>{pendingTransReqs.length}</div>
            <div style={S.statL}>Storage Tasks <span style={{color:"#F5A623"}}>→</span></div>
          </div>
          <div style={{...S.stat,border:"1px solid rgba(96,165,250,0.15)"}}>
            <div style={{fontSize:26,marginBottom:6}}>✅</div>
            <div style={{...S.statN,color:"#60A5FA",fontSize:28}}>{acceptedJobs.length}</div>
            <div style={S.statL}>Jobs Accepted</div>
          </div>
        </div>

        {/* Show open jobs right on dashboard */}
        {openJobs.length>0?(
          <>
            <div style={{...S.h1,fontSize:17,marginBottom:4}}>🔔 Jobs Waiting For You</div>
            <div style={{...S.sub,marginBottom:12}}>Accept a job below to get started</div>
            {openJobs.map(job=>renderTransportJobCard(job,true))}
          </>
        ):(
          <div style={{...S.card,textAlign:"center",padding:36}}>
            <div style={{fontSize:44,marginBottom:10}}>📭</div>
            <div style={{fontWeight:700,color:"#7A9BB5",fontSize:15}}>No open jobs right now</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginTop:6}}>When a farmer confirms a buyer's booking, a delivery job will appear here</div>
          </div>
        )}
      </div>
    );

    if(activeTab==="jobs") return (
      <div>
        <div style={S.h1}>🚛 Transport Jobs</div>
        <div style={S.sub}>Deliver crops from farmers to buyers</div>

        {openJobs.length===0&&acceptedJobs.length===0?(
          <div style={{...S.card,textAlign:"center",padding:40}}>
            <div style={{fontSize:40,marginBottom:12}}>📭</div>
            <div style={{fontWeight:700,color:"#7A9BB5"}}>No transport jobs yet</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>When a farmer accepts a buyer's booking, the job appears here</div>
          </div>
        ):(
          <>
            {openJobs.length>0&&(
              <>
                <div style={{fontSize:13,fontWeight:700,color:"#3DD68C",marginBottom:10}}>🟢 Open — {openJobs.length} job{openJobs.length>1?"s":""} available</div>
                {openJobs.map(job=>renderTransportJobCard(job,true))}
              </>
            )}
            {acceptedJobs.length>0&&(
              <>
                <div style={{fontSize:13,fontWeight:700,color:"#60A5FA",marginBottom:10,marginTop:8}}>✅ Accepted — {acceptedJobs.length} job{acceptedJobs.length>1?"s":""} in progress</div>
                {acceptedJobs.map(job=>renderTransportJobCard(job,false))}
              </>
            )}
          </>
        )}
      </div>
    );
    if(activeTab==="routes") {
      const allTransReqs=transportRequests;
      return (
        <div>
          <div style={S.h1}>🏭 Available Storage Tasks</div>
          <div style={S.sub}>Cold storage accepted farmers — transport their crops to storage</div>
          {allTransReqs.length===0?(
            <div style={{...S.card,textAlign:"center",padding:40}}>
              <div style={{fontSize:40,marginBottom:12}}>📭</div>
              <div style={{fontWeight:700,color:"#7A9BB5"}}>No transport requests yet</div>
              <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>When cold storage accepts a farmer, you'll see the transport job here</div>
            </div>
          ):allTransReqs.map(r=>(
            <div key={r.id} style={{...S.cropCard,border:`1.5px solid ${r.status==="pending"?"rgba(245,166,35,0.35)":r.status==="accepted"?"rgba(61,214,140,0.3)":"rgba(224,82,82,0.25)"}`,marginBottom:14}}>
              {/* Header */}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                <div>
                  <div style={{fontWeight:900,fontSize:15,color:"#E8EFF5"}}>🏭 {r.storageName}</div>
                  <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Requested {r.createdAt}</div>
                </div>
                <span style={S.badge(r.status==="pending"?"yellow":r.status==="accepted"?"green":"red")}>
                  {r.status==="pending"?"⏳ Pending":r.status==="accepted"?"✅ Accepted":"❌ Declined"}
                </span>
              </div>

              {/* Trip details */}
              <div style={{background:"rgba(245,166,35,0.06)",borderRadius:10,padding:"12px 14px",marginBottom:12,border:"1px solid rgba(245,166,35,0.12)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:10,color:"#7A9BB5",fontWeight:700,marginBottom:2}}>PICKUP FROM</div>
                    <div style={{fontSize:13,fontWeight:800,color:"#E8EFF5"}}>📍 {r.pickupLocation}</div>
                  </div>
                  <div style={{fontSize:20,color:"#F5A623"}}>→</div>
                  <div style={{flex:1,textAlign:"right"}}>
                    <div style={{fontSize:10,color:"#7A9BB5",fontWeight:700,marginBottom:2}}>DROP AT</div>
                    <div style={{fontSize:13,fontWeight:800,color:"#E8EFF5"}}>🏭 {r.dropLocation}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  <span style={{...S.badge("yellow"),fontSize:11}}>{CROP_DATA[r.cropType]?.emoji||"🌾"} {r.cropType}</span>
                  <span style={{...S.badge("blue"),fontSize:11}}>⚖️ {r.tons} tons</span>
                  <span style={{...S.badge("green"),fontSize:11}}>📅 By {r.fromDate}</span>
                </div>
              </div>

              {/* Farmer info */}
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,padding:"8px 12px",background:"rgba(61,214,140,0.06)",borderRadius:8,border:"1px solid rgba(61,214,140,0.12)"}}>
                <div style={{fontSize:24}}>👨‍🌾</div>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#3DD68C"}}>Farmer</div>
                  <div style={{fontSize:13,color:"#E8EFF5",fontWeight:600}}>{r.farmerName}</div>
                </div>
              </div>

              {/* Actions */}
              {r.status==="pending"&&(
                <div style={{display:"flex",gap:8}}>
                  <button style={{...S.btn("green"),flex:1}} onClick={()=>{setTransportRequests(p=>p.map(x=>x.id===r.id?{...x,status:"accepted"}:x));showToast("Transport job accepted! 🚛");}}>
                    ✓ Accept Run
                  </button>
                  <button style={{...S.btn("red"),flex:1}} onClick={()=>{setTransportRequests(p=>p.map(x=>x.id===r.id?{...x,status:"declined"}:x));showToast("Declined.","error");}}>
                    ✕ Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }
    return <div style={{color:"#7A9BB5",padding:20,textAlign:"center"}}>Coming soon...</div>;
  };

  // ── Storage ────────────────────────────────────────────────────────────────
  const renderStorage=()=>{
    const ownFacilities=myStorage.filter(s=>s.ownerId===user?.id);
    if(activeTab==="dashboard") {
      const incomingReqs=storageRequests.filter(r=>ownFacilities.some(s=>s.id===r.storageId)&&r.status==="pending");
      return (
        <div>
          <div style={{marginBottom:20}}>
            <div style={{color:"#7A9BB5",fontSize:14}}>👋 {t.welcomeBack},</div>
            <div style={{fontSize:26,fontWeight:900,color:"#E8EFF5"}}>{user.name}</div>
            <div style={{fontSize:13,color:"#A78BFA",marginTop:4}}>🏭 Storage Dashboard</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,marginBottom:20}}>
            {ownFacilities.map((st,i)=>(
              <div key={i} style={{...S.stat,border:"1px solid rgba(192,132,252,0.15)"}}>
                <div style={{fontSize:22,marginBottom:6}}>🏭</div>
                <div style={{...S.statN,color:"#A78BFA"}}>{st.available}t</div>
                <div style={S.statL}>{st.name}</div>
              </div>
            ))}
            <div style={{...S.stat,border:"1px solid rgba(245,158,11,0.2)",cursor:"pointer"}} onClick={()=>setActiveTab("reservations")}>
              <div style={{fontSize:22,marginBottom:6}}>📋</div>
              <div style={{...S.statN,color:"#F5A623"}}>{incomingReqs.length}</div>
              <div style={S.statL}>Pending Requests{incomingReqs.length>0&&<span style={{color:"#F5A623",marginLeft:5}}>→</span>}</div>
            </div>
          </div>
          {incomingReqs.length>0&&(
            <div style={{...S.card,border:"1px solid rgba(245,158,11,0.2)",cursor:"pointer"}} onClick={()=>setActiveTab("reservations")}>
              <div style={{fontSize:13,fontWeight:800,color:"#F5A623",marginBottom:4}}>🔔 {incomingReqs.length} new storage request{incomingReqs.length>1?"s":""} waiting!</div>
              <div style={{fontSize:12,color:"#7A9BB5"}}>Tap to review and accept or deny →</div>
            </div>
          )}
        </div>
      );
    }
    if(activeTab==="capacity") return (
      <div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div><div style={S.h1}>🏭 {t.myCapacity}</div><div style={S.sub}>Manage your storage facilities</div></div>
          <button style={{...S.btn("green",true)}} onClick={()=>setShowAddStorage(v=>!v)}>{showAddStorage?"✕ Close":"＋ Add"}</button>
        </div>
        {showAddStorage&&(
          <div style={{...S.card,border:"1px solid rgba(192,132,252,0.2)",marginBottom:16}}>
            <div style={{fontSize:14,fontWeight:800,color:"#A78BFA",marginBottom:12}}>＋ New Facility</div>
            <div><label style={S.lbl}>{t.storageName}</label><input style={{...S.inp,marginBottom:10}} value={newStorage.name} placeholder="My Cold Hub" onChange={e=>setNewStorage({...newStorage,name:e.target.value})}/></div>
            <div><label style={S.lbl}>📍 Location</label><input style={{...S.inp,marginBottom:10}} value={newStorage.location||""} placeholder="e.g. Nashik, Maharashtra" onChange={e=>setNewStorage({...newStorage,location:e.target.value})}/></div>
            <div><label style={S.lbl}>{t.totalCap}</label><input style={{...S.inp,marginBottom:10}} value={newStorage.totalCap} placeholder="500" onChange={e=>setNewStorage({...newStorage,totalCap:e.target.value})}/></div>
            <div><label style={S.lbl}>{t.costPerDayLbl}</label><input style={{...S.inp,marginBottom:14}} value={newStorage.costPerDay} placeholder="8" onChange={e=>setNewStorage({...newStorage,costPerDay:e.target.value})}/></div>
            <button style={{...S.btn("green"),width:"100%"}} onClick={handleAddStorage}>✓ {t.addStorageBtn}</button>
          </div>
        )}
        {ownFacilities.length===0&&(
          <div style={{...S.card,textAlign:"center",padding:40}}>
            <div style={{fontSize:40,marginBottom:12}}>🏭</div>
            <div style={{fontWeight:700,color:"#7A9BB5"}}>No facilities yet</div>
            <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>Click ＋ Add to register your first storage facility</div>
          </div>
        )}
        {ownFacilities.map((st,i)=>(
          <div key={i} style={S.cropCard}>
            <div style={{fontWeight:800,fontSize:15,color:"#E8EFF5",marginBottom:8}}>🏭 {st.name} · 📍 {st.location}</div>
            <div style={{display:"flex",gap:10,marginBottom:8}}>
              <div style={{flex:1,textAlign:"center",background:"rgba(61,214,140,0.08)",borderRadius:8,padding:"8px"}}>
                <div style={{fontWeight:800,color:"#3DD68C"}}>{st.available}t</div>
                <div style={{fontSize:10,color:"#7A9BB5"}}>Free</div>
              </div>
              <div style={{flex:1,textAlign:"center",background:"rgba(96,165,250,0.08)",borderRadius:8,padding:"8px"}}>
                <div style={{fontWeight:800,color:"#60A5FA"}}>{st.totalCap}t</div>
                <div style={{fontSize:10,color:"#7A9BB5"}}>Total</div>
              </div>
            </div>
            <div style={{height:6,background:"rgba(61,214,140,0.1)",borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",background:"#3DD68C",width:`${(st.available/st.totalCap)*100}%`,borderRadius:3}}/>
            </div>
          </div>
        ))}
      </div>
    );
    if(activeTab==="reservations") {
      const pendingReqs=storageRequests.filter(r=>ownFacilities.some(s=>s.id===r.storageId));
      const pendingCount=pendingReqs.filter(r=>r.status==="pending").length;
      return (
        <div>
          <div style={S.h1}>📅 Storage Requests</div>
          <div style={S.sub}>Farmer storage booking requests — accept or deny</div>
          {pendingReqs.length===0?(
            <div style={{...S.card,textAlign:"center",padding:40}}>
              <div style={{fontSize:40,marginBottom:12}}>📭</div>
              <div style={{fontWeight:700,color:"#7A9BB5"}}>No storage requests yet</div>
              <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>Farmers can request storage from the Logistics tab</div>
            </div>
          ):pendingReqs.map(r=>{
            const days=Math.max(1,Math.round((new Date(r.toDate)-new Date(r.fromDate))/86400000));
            const totalCost=r.costPerDay*r.tons*days;
            return (
              <div key={r.id} style={{...S.cropCard,border:`2px solid ${r.status==="pending"?"rgba(245,158,11,0.3)":r.status==="accepted"?"rgba(61,214,140,0.22)":"rgba(224,82,82,0.2)"}`,marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div>
                    <div style={{fontWeight:900,fontSize:16,color:"#E8EFF5"}}>👨‍🌾 {r.farmerName}</div>
                    <div style={{fontSize:11,color:"#7A9BB5",marginTop:2}}>Requested on {r.createdAt}</div>
                  </div>
                  <span style={S.badge(r.status==="pending"?"yellow":r.status==="accepted"?"green":"red")}>
                    {r.status==="pending"?"⏳ Pending":r.status==="accepted"?"✅ Accepted":"❌ Denied"}
                  </span>
                </div>

                <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8,marginBottom:12}}>
                  {[
                    {label:"Storage Facility",val:r.storageName,icon:"🏭",c:"#A78BFA"},
                    {label:"Crop Type",val:`${CROP_DATA[r.cropType]?.emoji||"🌾"} ${r.cropType}`,icon:"",c:"#3DD68C"},
                    {label:"Quantity",val:`${r.tons} tons`,icon:"⚖️",c:"#60A5FA"},
                    {label:"Duration",val:`${days} days`,icon:"📅",c:"#F5A623"},
                    {label:"From",val:r.fromDate,icon:"📅",c:"#94a3b8"},
                    {label:"To",val:r.toDate,icon:"📅",c:"#94a3b8"},
                  ].map((item,i)=>(
                    <div key={i} style={{background:"rgba(61,214,140,0.05)",borderRadius:8,padding:"8px 10px"}}>
                      <div style={{fontSize:10,color:"#7A9BB5",marginBottom:2}}>{item.label}</div>
                      <div style={{fontSize:13,fontWeight:800,color:item.c}}>{item.val}</div>
                    </div>
                  ))}
                </div>

                <div style={{padding:"10px 14px",borderRadius:10,background:"rgba(61,214,140,0.07)",border:"1px solid rgba(74,222,128,0.15)",marginBottom:12}}>
                  <div style={{fontSize:11,color:"#7A9BB5",marginBottom:2}}>💰 Revenue if accepted</div>
                  <div style={{fontSize:18,fontWeight:900,color:"#3DD68C"}}>Rs {totalCost.toLocaleString()}</div>
                  <div style={{fontSize:11,color:"#7A9BB5"}}>Rs{r.costPerDay}/ton/day × {r.tons}t × {days} days</div>
                </div>

                {r.status==="pending"&&(
                  <div style={{display:"flex",gap:8}}>
                    <button style={{...S.btn("green"),flex:1}} onClick={()=>handleAcceptStorageReq(r.id)}>✓ Accept</button>
                    <button style={{...S.btn("red"),flex:1}} onClick={()=>handleDenyStorageReq(r.id)}>✕ Deny</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }
    return <div style={{color:"#7A9BB5",padding:20,textAlign:"center"}}>Coming soon...</div>;
  };

  // ── Main render ────────────────────────────────────────────────────────────
  const tabs=TABS[role]||[];
  const renderContent=()=>{
    if(role==="farmer") return renderFarmer();
    if(role==="buyer") return renderBuyer();
    if(role==="transport") return renderTransport();
    if(role==="storage") return renderStorage();
    return null;
  };

  return (
    <div style={S.app}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700;9..40,800;9..40,900&display=swap');*{box-sizing:border-box}body{margin:0}input:focus,select:focus{border-color:#16a34a!important;outline:none;box-shadow:0 0 0 3px rgba(245,166,35,0.15)!important}::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(245,166,35,0.25);border-radius:2px}@keyframes pulse{0%,100%{opacity:1;transform:translateY(-50%) scale(1)}50%{opacity:0.7;transform:translateY(-50%) scale(1.15)}}`}</style>
      {/* Header */}
      <div style={S.hdr}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:34,height:34,background:"linear-gradient(135deg,#16a34a,#4ade80)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🌿</div>
          <span style={S.logo}>HarvestSync</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {["en","hi","te"].map(l=><button key={l} style={S.langBtn(lang===l)} onClick={()=>setLang(l)}>{l==="en"?"EN":l==="hi"?"हि":"తె"}</button>)}
          <div style={{width:1,height:20,background:"rgba(61,214,140,0.18)",margin:"0 4px"}}/>
          <button style={{...S.btn("",true),fontSize:11,padding:"5px 10px"}} onClick={handleLogout}>{t.logoutBtn}</button>
        </div>
      </div>
      {/* Tab Bar */}
      <div style={S.tabBar}>
        {tabs.map(tab=>(
          <button key={tab.key} style={S.tab(activeTab===tab.key)} onClick={()=>setActiveTab(tab.key)}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>
      {/* Content */}
      <div style={S.content}>{renderContent()}</div>
      {/* Toast */}
      {toast&&<div style={S.toast(toast.type)}>{toast.type==="success"?"✓":""} {toast.msg}</div>}
      {/* Route Map Modal */}
      {mapJob&&<RouteMap job={mapJob} onClose={()=>setMapJob(null)} t={t}/>}
      {/* Bid Modal */}
      {modal?.type==="bid"&&(
        <div style={S.overlay} onClick={e=>e.target===e.currentTarget&&setModal(null)}>
          <div style={S.modal}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{fontSize:18,fontWeight:800,color:"#E8EFF5"}}>🛒 {t.bookCrop}</div>
              <button style={{background:"#0E1F2B",border:"1px solid #374151",borderRadius:8,color:"#7A9BB5",cursor:"pointer",padding:"6px 10px",fontSize:13}} onClick={()=>setModal(null)}>✕</button>
            </div>
            <div style={{...S.cropCard,marginBottom:14,borderLeft:`3px solid ${CROP_DATA[modal.crop?.name]?.color||"#3DD68C"}`}}>
              <div style={{fontWeight:800,color:"#E8EFF5"}}>{CROP_DATA[modal.crop?.name]?.emoji} {modal.crop?.name}</div>
              <div style={{fontSize:12,color:"#7A9BB5",marginTop:4}}>👨‍🌾 {modal.crop?.farmerName} · Rs{modal.crop?.price}/kg asking</div>
            </div>
            <div style={{marginBottom:10}}><label style={S.lbl}>{t.enterQty}</label><input style={S.inp} value={bidForm.qty} placeholder="200" onChange={e=>setBidForm({...bidForm,qty:e.target.value})}/></div>
            <div style={{marginBottom:10}}><label style={S.lbl}>{t.enterPrice}</label><input style={S.inp} value={bidForm.price} placeholder={modal.crop?.price} onChange={e=>setBidForm({...bidForm,price:e.target.value})}/></div>
            <div style={{marginBottom:16}}><label style={S.lbl}>{t.enterPickup}</label><input style={S.inp} type="date" value={bidForm.pickup} onChange={e=>setBidForm({...bidForm,pickup:e.target.value})}/></div>
            {bidForm.price&&MARKET_PRICES[modal.crop?.name]&&(
              <div style={{fontSize:12,marginBottom:12,padding:"8px 12px",borderRadius:8,background:Number(bidForm.price)<MARKET_PRICES[modal.crop.name].msp?"rgba(224,82,82,0.12)":"rgba(61,214,140,0.08)",color:Number(bidForm.price)<MARKET_PRICES[modal.crop.name].msp?"rgba(224,82,82,0.3)":"#3DD68C"}}>
                {Number(bidForm.price)<MARKET_PRICES[modal.crop.name].msp?t.belowMSP:t.aboveMSP}
              </div>
            )}
            <button style={{...S.btn("blue"),width:"100%"}} onClick={()=>handleSubmitBid(modal.crop?.id)}>📤 Send Request — Track in My Orders</button>
            <div style={{textAlign:"center",marginTop:10,fontSize:11,color:"#7A9BB5"}}>You'll be taken to My Orders to track your request live</div>
          </div>
        </div>
      )}
      {/* Confirmed Modal */}
      {modal?.type==="confirmed"&&(
        <div style={S.overlay} onClick={()=>setModal(null)}>
          <div style={{...S.modal,textAlign:"center",padding:36}}>
            <div style={{fontSize:56,marginBottom:16}}>🎉</div>
            <div style={{fontSize:22,fontWeight:900,color:"#3DD68C",marginBottom:8}}>{t.confirmBooking}</div>
            <div style={{fontSize:14,color:"#7A9BB5",marginBottom:20,lineHeight:1.6}}>{t.confirmMsg}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:20}}>
              {[t.digitalAgreement,t.transportNotified,t.coldStorageAvail,t.priceRecorded].map((x,i)=>(
                <div key={i} style={{background:"rgba(61,214,140,0.08)",borderRadius:10,padding:10,fontSize:12,color:"#3DD68C",border:"1px solid rgba(74,222,128,0.15)"}}>✓ {x}</div>
              ))}
            </div>
            <button style={{...S.btn("green"),width:"100%"}} onClick={()=>setModal(null)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

