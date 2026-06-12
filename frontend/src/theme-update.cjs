const fs = require('fs');

function updateFile(path) {
  if (!fs.existsSync(path)) return;
  let content = fs.readFileSync(path, 'utf8');

  // Backgrounds
  content = content.replace(/bg-weather-darkBg/g, 'bg-slate-50');
  content = content.replace(/bg-slate-900\/\d+/g, 'bg-white/60');
  content = content.replace(/bg-slate-950\/\d+/g, 'bg-white/70');
  content = content.replace(/bg-black\/\d+/g, 'bg-slate-100/60');
  
  // Borders
  content = content.replace(/border-white\/5/g, 'border-slate-200/60');
  content = content.replace(/border-white\/10/g, 'border-slate-300/80');

  // Text colors
  content = content.replace(/text-white/g, 'text-slate-900');
  content = content.replace(/text-slate-100/g, 'text-slate-800');
  content = content.replace(/text-slate-200/g, 'text-slate-700');
  content = content.replace(/text-slate-300/g, 'text-slate-600');
  content = content.replace(/text-slate-400/g, 'text-slate-500');
  content = content.replace(/text-slate-500/g, 'text-slate-400');

  // Buttons and special backgrounds
  content = content.replace(/hover:bg-slate-800/g, 'hover:bg-slate-100');
  content = content.replace(/bg-white\/10/g, 'bg-slate-900/10');
  content = content.replace(/bg-slate-800/g, 'bg-white');
  content = content.replace(/hover:text-slate-200/g, 'hover:text-slate-800');

  fs.writeFileSync(path, content);
}

['App.jsx', 'components/AdminPanel.jsx', 'components/WeatherCharts.jsx'].forEach(file => {
  updateFile('e:/Yaticorp/wheather/frontend/src/' + file);
});
