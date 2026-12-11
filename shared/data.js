const chart = document.querySelector('#chart');
const legend = document.querySelector('#chart-legend');
const reading = document.querySelector('#reading');
const table = document.querySelector('#data-table');
const slider = document.querySelector('#chart-slider');
const select = document.querySelector('#chart-select');
const time = document.querySelector('#cursor-time');
const work = document.querySelector('[data-work]').dataset.work;

const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const num = new Intl.NumberFormat('zh-CN');
const svg = (content, title, description, viewBox = '0 0 720 352', interactive = false) =>
  `<svg viewBox="${viewBox}" role="${interactive ? 'group' : 'img'}" aria-labelledby="viz-title viz-desc"><title id="viz-title">${escape(title)}</title><desc id="viz-desc">${escape(description)}</desc>${content}</svg>`;
const label = (x, y, value, anchor = 'middle', small = false) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="viz-text${small ? ' small' : ''}">${escape(value)}</text>`;
const line = (x1,y1,x2,y2,stroke,width=1,dash='') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const circle = (x,y,r,fill,stroke='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const rect = (x,y,w,h,fill,other='') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${other}/>`;
const legendItem = (color, text) => `<span><i style="background:${color}"></i>${escape(text)}</span>`;
const read = (caption,value,explanation) => {
  reading.innerHTML = `<span>${escape(caption)}</span><strong>${escape(value)}</strong><p>${escape(explanation)}</p>`;
};
const tabulate = (columns, rows) => {
  table.innerHTML = `<table><thead><tr>${columns.map(col=>`<th scope="col">${escape(col)}</th>`).join('')}</tr></thead><tbody>${
    rows.map(row=>`<tr>${row.map((cell,index)=>index===0 ? `<th scope="row">${escape(cell)}</th>` : `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')
  }</tbody></table>`;
};
function switches(update) {
  const buttons=[...document.querySelectorAll('[data-select]')];
  buttons.forEach(button=>button.addEventListener('click',()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    update(button.dataset.select);
  }));
}
function renderedHitZones() {
  chart.querySelectorAll('[data-viz]').forEach(target => {
    const activate = () => {
      const { viz, hour } = target.dataset;
      if (select) select.value=viz;
      if (slider) slider.value=hour ?? viz;
      (select || slider).dispatchEvent(new Event(select ? 'change' : 'input'));
    };
    target.addEventListener('click',activate);
  });
}

function transit() {
  const colors=['#396955','#b85840'];
  const examples={
    weekday:[
      [1020,2880,7050,6490,3680,2710,2580,2640,2860,3310,4080,6250,7660,5920,3650,2100,1420],
      [ 590,1760,4180,3750,2520,1920,2230,2070,2630,2570,3320,3940,5080,4250,2630,1980,1010],
    ],
    weekend:[
      [ 610,1120,1670,2210,3230,4020,4920,5320,6010,5630,5520,5650,5480,4650,4030,2690,1650],
      [ 460, 710,1120,1560,2380,3020,3350,3860,4830,4230,4720,5030,4480,3750,2890,2060,1530],
    ],
  };
  let kind='weekday';
  const hours=Array.from({length:17},(_,i)=>String(i+6).padStart(2,'0')+':00');
  const x=i=>66+i*37.6, y=v=>300-v/8000*253;
  function render(rebuildTable=false) {
    const i=Number(slider.value), values=examples[kind];
    const sum=values[0][i]+values[1][i];
    time.textContent=hours[i];
    read(hours[i]+' / 两线合计',num.format(sum)+' 人次',`青线 ${num.format(values[0][i])} 人次，朱线 ${num.format(values[1][i])} 人次。`);
    let content=label(66,24,'每小时进站量（人次）','start');
    for(let value=0;value<=8000;value+=2000) {
      content+=line(66,y(value),674,y(value),'#cbd1c2')+label(58,y(value)+5,num.format(value),'end',true);
    }
    for(let tick=0;tick<=16;tick+=4) content+=label(x(tick),326,hours[tick]);
    content+=rect(x(i)-13,42,26,258,'#d0decf61')+line(x(i),40,x(i),300,'#728073',1,'4 4');
    values.forEach((series,index)=>{
      const points=series.map((v,j)=>[x(j),y(v)].join(',')).join(' ');
      content+=`<polyline points="${points}" fill="none" stroke="${colors[index]}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
      content+=series.map((v,j)=>circle(x(j),y(v),i===j ? 6 : 2.3,colors[index],i===j ? '#fff' : 'none')).join('');
    });
    for(let j=0;j<=16;j++) content+=`<g class="viz-hit" data-viz="${j}">${rect(x(j)-17,37,34,264,'transparent')}<title>${hours[j]}</title></g>`;
    chart.innerHTML=svg(content,'两条地铁线路的模拟客流曲线','使用时段滑块读取每小时客流，或查看下方数据表。');
    legend.innerHTML=legendItem(colors[0],'青线')+legendItem(colors[1],'朱线');
    renderedHitZones();
    if(rebuildTable) tabulate(['时段','青线（人次）','朱线（人次）'],hours.map((hour,j)=>[hour,...values.map(series=>num.format(series[j]))]));
  }
  switches(value=>{kind=value;render(true);});
  slider.addEventListener('input',()=>render());
  render(true);
}

function shade() {
  const streets=['榆树路','砖厂巷','河岸步道','总站广场','旧城台阶','东门路口'];
  const hours=['10:00','12:00','14:00','16:00'];
  const sun=[
    [28,33,38,35],[31,35,40,38],[29,33,36,33],
    [32,38,42,39],[29,34,39,37],[30,36,41,38],
  ];
  const reductions=[
    [2,4,6,5],[1,3,3,2],[3,4,5,4],[0,1,2,1],[1,2,4,3],[2,3,4,3],
  ];
  const zones=[[112,71,130,77],[274,76,130,72],[445,49,116,91],[97,198,145,77],[271,183,140,83],[458,181,127,84]];
  const tones=['#ead7b6','#dfb288','#d98a62','#b25e40','#843b33'];
  const tone=value=>tones[Math.max(0,Math.min(4,Math.floor((value-28)/3)))];
  function render() {
    const h=Number(slider.value), i=Number(select.value);
    const difference=reductions[i][h];
    time.textContent=hours[h];
    read(streets[i]+' / '+hours[h], difference+' °C',`模拟气温：无遮阴处 ${sun[i][h]} °C，树荫下 ${sun[i][h]-difference} °C。`);
    let content=rect(0,0,720,350,'#ede5d5')+`<path d="M586,-20 Q556,30 594,96 T630,198 Q603,257 672,370 L742,370 L742,-20Z" fill="#91b3aa"/>`;
    content+=`<path d="M571,0 Q545,49 580,110 T615,204 Q601,262 652,342" fill="none" stroke="#edf4d5" stroke-width="2"/>`;
    content+=`<path d="M39 163 L548 156 M252 27 L254 304 M433 24 L430 325 M42 292 L608 283" fill="none" stroke="#fffaf0" stroke-width="12"/>`;
    content+=`<path d="M28 163 L551 156 M252 30 L254 304 M432 24 L431 326 M42 292 L607 283" fill="none" stroke="#ab9a86" stroke-width="1" stroke-dasharray="3 5"/>`;
    zones.forEach(([x,y,w,hh],index)=>{
      const value=sun[index][h];
      content+=`<g class="viz-hit" data-viz="${index}">${rect(x,y,w,hh,tone(value),`rx="5" stroke="${index===i?'#292820':'#916c59'}" stroke-width="${index===i ? 4 : 1}"`)}
      ${rect(x+8,y+8,w-16,hh-16,tone(value-reductions[index][h]),'rx="2" fill-opacity=".73" stroke="#fff5e0" stroke-opacity=".6"')}
      <text x="${x+w/2}" y="${y+hh/2+5}" text-anchor="middle" font-size="15" font-weight="700" fill="${value>=40 ? '#fffbef' : '#292520'}">${streets[index]}</text><title>${streets[index]}，${value} °C</title></g>`;
    });
    content+=label(670,33,'北')+line(669,40,669,67,'#43362f',1.6);
    chart.innerHTML=svg(content,'虚构街区各街段的模拟气温','通过街段下拉选择器或点击地图选择街段。', '0 0 720 350', true);
    legend.innerHTML=tones.map((color,index)=>legendItem(color,['≤30 °C','31–33 °C','34–36 °C','37–39 °C','≥40 °C'][index])).join('');
    renderedHitZones();
    tabulate(['街段','无遮阴（°C）','树荫下（°C）','温差（°C）'],streets.map((street,j)=>[street,sun[j][h],sun[j][h]-reductions[j][h],reductions[j][h]]));
  }
  slider.addEventListener('input',render);
  select.addEventListener('change',render);
  render();
}

function songs() {
  const years=['1990 年代','2000 年代','2010 年代','2020 年代'];
  const seconds=[
    [18,29,32,37,38,43,45,47,56,60,62,70],[14,26,32,34,36,39,44,46,49,53,66,73],
    [10,22,24,29,34,38,39,46,53,54,61,64],[8,9,15,20,24,28,32,36,37,48,56,68],
  ];
  const duration=[
    [188,193,240,206,215,230,239,250,210,255,229,261],[192,205,198,189,213,215,228,224,196,251,240,238],
    [173,199,188,198,224,203,213,188,236,253,229,220],[162,170,158,182,175,195,186,183,194,251,229,214],
  ];
  const colors=['#626983','#497c78','#996844','#9b4e77'];
  const median=values=>{const sorted=values.slice().sort((a,b)=>a-b);return (sorted[5]+sorted[6])/2;};
  let unit='seconds';
  function render() {
    const j=Number(select.value), share=unit==='share', max=share ? 40 : 80;
    const values=seconds.map((series,k)=>series.map((v,i)=>share ? v/duration[k][i]*100 : v));
    const format=v=>share ? v.toFixed(1)+'%' : Number(v.toFixed(1))+' 秒';
    read(years[j]+' / 样本中位数',format(median(values[j])),`本组共 12 首。首次副歌介于 ${format(Math.min(...values[j]))} 与 ${format(Math.max(...values[j]))} 之间。`);
    const x=value=>144+value/max*520;
    let content=label(144,31,share?'距歌曲开头占比':'首次副歌距开头（秒）','start');
    for(let i=0;i<=8;i++) {
      const value=max*i/8;
      content+=line(x(value),46,x(value),306,'#d7cbd0')+label(x(value),331,value+(share?'%':''));
    }
    values.forEach((samples,index)=>{
      const center=79+index*60;
      if(index===j) content+=rect(12,center-24,662,50,'#b87c9a19','rx="5"');
      content+=label(134,center+4,years[index],'end');
      const medianX=x(median(samples));
      content+=line(medianX,center-20,medianX,center+20,'#452437',3);
      content+=samples.map((sample,i)=>circle(x(sample),center+((i*7)%5-2)*6,5.8,colors[index],'#f7eee9')).join('');
    });
    chart.innerHTML=svg(content,'四组示意曲库的首次副歌时间点图','每个点表示一首模拟歌曲，竖线表示当组中位数。');
    legend.innerHTML=legendItem('#9b4e77','每个圆点为一首歌')+legendItem('#452437','组内中位数');
    tabulate(['样本','全曲（秒）','首次副歌（秒）','占时长'],seconds[j].map((value,index)=>[index+1,duration[j][index],value,(value/duration[j][index]*100).toFixed(1)+'%']));
  }
  switches(value=>{unit=value;render();});
  select.addEventListener('change',render);
  render();
}

function night() {
  const places=['商业街','社区公园','近郊水库','山地台站'];
  const hours=['21:00','22:00','23:00','00:00','01:00','02:00','03:00'];
  const data=[
    [17.1,15.5,12.8,8.4,6.4,5.2,4.4],[3.4,2.9,1.9,.61,.42,.45,.49],
    [.31,.25,.13,.052,.043,.05,.060],[.079,.046,.021,.013,.008,.009,.018],
  ];
  const tones=['#25334e','#345473','#46858a','#82a68d','#d9be79','#ead393'];
  function paletteIndex(value) {
    return Math.min(5,Math.max(0,Math.floor((Math.log10(value)+2.2)*1.5)));
  }
  function render() {
    const h=Number(slider.value), i=Number(select.value), value=data[i][h];
    time.textContent=hours[h];
    const low=Math.min(...data[i]);
    read(places[i]+' / '+hours[h],value.toFixed(3)+' lx',`本站最暗的一次记录在 ${hours[data[i].indexOf(low)]}，为 ${low.toFixed(3)} lx。`);
    let content=label(142,30,'夜间水平照度（lux，对数色阶）','start');
    hours.forEach((hour,j)=>{content+=label(177+j*75,303,hour);});
    data.forEach((series,j)=>{
      const t=73+j*49;
      content+=label(127,t+26,places[j],'end');
      series.forEach((cell,k)=>{
        const colorIndex=paletteIndex(cell), x=142+k*75;
        const active=i===j&&h===k;
        content+=`<g class="viz-hit" data-viz="${j}" data-hour="${k}">${rect(x,t,69,42,tones[colorIndex],`rx="3" stroke="${active?'#a64c27':'none'}" stroke-width="3"`)}
        <text x="${x+34.5}" y="${t+25}" text-anchor="middle" fill="${colorIndex<3?'#fff':'#18282a'}" font-size="14">${cell.toFixed(cell<.1 ? 3 : 1)}</text><title>${places[j]} ${hours[k]}，${cell} lx</title></g>`;
      });
    });
    chart.innerHTML=svg(content,'四个观测点的模拟夜空照度热力图','点选表格中的格子，或使用时段滑块和观测点选择器。','0 0 720 327',true);
    legend.innerHTML=legendItem(tones[0],'照度低')+legendItem(tones[2],'中间值')+legendItem(tones[5],'照度高');
    renderedHitZones();
    tabulate(['观测点',...hours],data.map((series,index)=>[places[index],...series.map(value=>value.toFixed(3))]));
  }
  slider.addEventListener('input',render);
  select.addEventListener('change',render);
  render();
}

const charts={transit,shade,songs,night};
charts[work]();
