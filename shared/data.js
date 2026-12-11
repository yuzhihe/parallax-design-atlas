import { atmosphere, census, cities, colors, hoursOfDay, rainDays, rainfall } from './series.js';

const work = document.querySelector('[data-work]').dataset.work;
const figure = document.getElementById('plot');
const reading = document.getElementById('reading');
const table = document.getElementById('table');
const byId = id => document.getElementById(id);
const ticks = [1,32,60,91,121,152,182,213,244,274,305,335];
const monthNames=Array.from({length:12},(_,i)=>(i+1)+' 月');

const line = (x1,y1,x2,y2,stroke,width=1,dash='') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const label = (x,y,value,anchor='middle',cls='chart-label') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${value}</text>`;
const dot = (x,y,fill) => `<circle cx="${x}" cy="${y}" r="4" fill="${fill}" stroke="#f8f8f5" stroke-width="1.3"/>`;
const bar = (x,y,w,h,fill,attrs='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`;
const poly = (points,color,dash='') =>
  `<polyline points="${points.map(pair=>pair.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2.25" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;

function setup() {
  const w=Math.max(275,Math.round(figure.clientWidth || 650));
  const narrow=w<495;
  const x0=43, x1=w-17, y0=narrow ? 205 : 255, y1=35;
  return {w, narrow, x0, x1, y0, y1, x:(v,max)=>x0+(x1-x0)*v/max, y:(v,min,max)=>y0-(y0-y1)*(v-min)/(max-min)};
}

function render(content,w,h,title,description,interactive=false) {
  figure.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="${interactive?'group':'img'}" aria-labelledby="plot-title plot-desc"><title id="plot-title">${title}</title><desc id="plot-desc">${description}</desc>${content}</svg>`;
}

function grid(frame, marks, unit, min, max) {
  let content=label(frame.x0,20,unit,'start');
  for (const value of marks) {
    const y=frame.y(value,min,max);
    content+=line(frame.x0,y,frame.x1,y,'#dbdfd7')+label(frame.x0-7,y+4,value,'end');
  }
  return content;
}

function key(x,y,color,description,dash='') {
  return line(x,y-4,x+17,y-4,color,2.4,dash)+label(x+23,y,description,'start','chart-key');
}

function tableHTML(columns,rows) {
  const head=columns.length ? '<thead><tr>'+columns.map(c=>`<th scope="col">${c}</th>`).join('')+'</tr></thead>' : '';
  return '<table>'+head+'<tbody>'+rows.map(([first,...rest])=>`<tr><th scope="row">${first}</th>${rest.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')+'</tbody></table>';
}
function setSwitch(group,update) {
  const buttons=[...byId(group).querySelectorAll('button')];
  for(const button of buttons) button.addEventListener('click',()=>{
    for(const choice of buttons) choice.setAttribute('aria-pressed',String(choice===button));
    update(button.dataset.value);
  });
}
function trackResize(draw) {
  const resize = new ResizeObserver(draw);
  resize.observe(figure);
  draw();
}
function formatDate(day) {
  return new Date(Date.UTC(2026,0,day)).toLocaleDateString('zh-CN',{timeZone:'UTC',month:'long',day:'numeric'});
}
function clock(hours) {
  const minutes=Math.round(hours*60);
  return `${Math.floor(minutes/60)} 小时 ${minutes%60} 分`;
}

function daylight() {
  const input=byId('day');
  const min=8,max=16;
  function draw() {
    const f=setup();
    const day=Number(input.value);
    byId('day-value').textContent=formatDate(day);
    const levels=cities.map(([city,latitude])=>[city,hoursOfDay(day,latitude)]);
    reading.innerHTML=tableHTML([],levels.map(([city,hours])=>[city,clock(hours)]));
    let content=grid(f,[8,10,12,14,16],'日出至日落（小时）',min,max);
    ticks.forEach((d,i)=>{if (i%2===0) content+=label(f.x(d-1,364),f.y0+22,monthNames[i],i===0?'start':'middle');});
    const current=f.x(day-1,364);
    content+=line(current,f.y1,current,f.y0,'#706e5f',1,'3 4');
    cities.forEach(([city,lat],i)=>{
      const times=Array.from({length:92},(_,j)=>[f.x(j*4,364),f.y(hoursOfDay(j*4+1,lat),min,max)]);
      content+=poly(times,colors[i])+dot(current,f.y(levels[i][1],min,max),colors[i]);
      content+=key(f.x0+i*80,f.y0+55,colors[i],city);
    });
    render(content,f.w,f.y0+71,'三地日长的全年走势','使用日期滑块读取三地当天由日出到日落的时间。');
  }
  input.addEventListener('input',draw);
  table.innerHTML=tableHTML(['每月 1 日',...cities.map(([c])=>c)],ticks.map((d,i)=>[monthNames[i],...cities.map(([,lat])=>clock(hoursOfDay(d,lat))) ]));
  trackResize(draw);
}

function rain() {
  const selector=byId('month');
  selector.value='6';
  let mode='rain';
  function draw() {
    const f=setup(), index=Number(selector.value)-1;
    const dry=mode==='days';
    const data=dry?rainDays:rainfall, unit=dry?'天':'毫米';
    const max=dry?20:500;
    let content=grid(f,dry?[0,5,10,15,20]:[0,100,200,300,400,500],dry?'月平均雨日（天）':'月平均雨量（毫米）',0,max);
    const width=(f.x1-f.x0)/12;
    data.forEach((n,i)=>{
      const x=f.x(i,12), top=f.y(n,0,max);
      content+=bar(x+2,top,Math.max(3,width-4),f.y0-top,i===index?'#a63822':'#628778',`data-bar="${i}"`);
      content+=bar(x,f.y1,width,f.y0-f.y1,'transparent',`data-bar="${i}"`);
      if(!f.narrow || i%2===0) content+=label(x+width/2,f.y0+22,f.narrow ? String(i+1) : monthNames[i]);
    });
    if (f.narrow) content+=label(f.x1,f.y0+22,'月','end');
    render(content,f.w,f.y0+39,'香港天文台逐月气候平均值','使用月份选择框，或点击图中的月份查看读数。',true);
    reading.innerHTML=`<span>${monthNames[index]}</span><b>${data[index].toFixed(dry?2:1)} ${unit}</b><p>${dry ? rainfall[index].toFixed(1)+' 毫米平均雨量' : rainDays[index].toFixed(2)+' 天平均雨日'}</p>`;
  }
  selector.addEventListener('change',draw);
  figure.addEventListener('click',event=>{
    const index=event.target.dataset.bar;
    if (index === undefined) return;
    selector.value=String(Number(index)+1);
    draw();
  });
  setSwitch('指标',value=>{mode=value; draw();});
  table.innerHTML=tableHTML(['月份','雨量（毫米）','雨日（天）'],monthNames.map((month,i)=>[month,rainfall[i].toFixed(1),rainDays[i].toFixed(2)]));
  trackResize(draw);
}

function age() {
  const palette=['#9aaf9b','#476c5a','#a64931'];
  const ageBands=['0–14 岁','15–64 岁','65 岁及以上'];
  let mode='all';
  function draw() {
    const f=setup();
    const all=mode==='all';
    const max=all?100:16;
    const marks=all?[0,25,50,75,100]:[0,4,8,12,16];
    let content=label(f.x0,20,all?'占总人口的比例':'65 岁及以上占比','start');
    marks.forEach(v=>{
      content+=line(f.x(v,max),43,f.x(v,max),222,'#d8ddd4')+label(f.x(v,max),239,v+'%',v===0?'start':v===max?'end':'middle');
    });
    census.forEach(([year,...bands],i)=>{
      const y=58+53*i;
      content+=label(f.x0-7,y+19,year,'end');
      let sum=0;
      if(all) {
        bands.forEach((n,k)=>{
          content+=bar(f.x(sum,max),y,f.x(n,max)-f.x0,26,palette[k]);
          sum+=n;
        });
      } else {
        const n=bands[2];
        content+=bar(f.x0,y,f.x(n,max)-f.x0,26,palette[2]);
        content+=`<text x="${f.x(n,max)-6}" y="${y+18}" text-anchor="end" fill="#fff" style="font: 12px Arial,sans-serif">${n.toFixed(2)}%</text>`;
      }
    });
    if(all) ageBands.forEach((band,i)=>{content+=key(f.x0+i*(f.narrow?76:115),270,palette[i],f.narrow&&i===2?'65+ 岁':band);});
    render(content,f.w,all?282:255,'三次全国人口普查年龄比例','颜色对应年龄组。图表下方的数据表给出各组准确百分比。');
    const change=(census[2][3]-census[0][3]).toFixed(2);
    reading.innerHTML=`<span>2020 年，65 岁及以上</span><b>13.50%</b><p>较 2000 年增加 ${change} 个百分点。</p>`;
  }
  setSwitch('显示方式',value=>{mode=value;draw();});
  table.innerHTML=tableHTML(['年份',...ageBands],census.map(([year,...bands])=>[year,...bands.map(n=>n.toFixed(2)+'%')]));
  trackResize(draw);
}

function air() {
  const input=byId('altitude');
  const base=atmosphere(0);
  function draw() {
    const f=setup(), km=Number(input.value), current=atmosphere(km);
    byId('altitude-value').textContent=km+' km';
    let content=grid(f,[0,25,50,75,100],'相对海平面（%）',0,100);
    [0,5,10,15,20].forEach(v=>{content+=label(f.x(v,20),f.y0+22,v+' km',v===20?'end':v===0?'start':'middle');});
    content+=line(f.x(km,20),f.y1,f.x(km,20),f.y0,'#706e5f',1,'3 4');
    const n=185;
    const profile=Array.from({length:n},(_,i)=>atmosphere(i*20/(n-1)));
    ['气压','密度'].forEach((name,i)=>{
      const points=profile.map((values,j)=>[f.x(j,n-1),f.y(values[i]/base[i]*100,0,100)]);
      const dash=i?'5 4':'';
      content+=poly(points,colors[i],dash)+dot(f.x(km,20),f.y(current[i]/base[i]*100,0,100),colors[i])+key(f.x0+i*82,f.y0+53,colors[i],name,dash);
    });
    render(content,f.w,f.y0+68,'高度和空气的压力及密度','两条曲线用海平面的数值归一化。海拔滑块可以查看具体压力和密度。');
    reading.innerHTML=tableHTML([],[
      ['压力',current[0].toFixed(1)+' kPa'],
      ['密度',current[1].toFixed(3)+' kg/m³'],
    ]);
  }
  input.addEventListener('input',draw);
  table.innerHTML=tableHTML(['海拔','压力','密度'],[0,2,5,8,11,15,20].map(km=>{
    const [p,d]=atmosphere(km);
    return [km+' km',p.toFixed(1)+' kPa',d.toFixed(3)+' kg/m³'];
  }));
  trackResize(draw);
}

({ daylight, rain, age, air })[work]();
