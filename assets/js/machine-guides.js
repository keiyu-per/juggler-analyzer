// CR-2026-019: display-only guide; numerical baseline is passed from machines.js.
const GUIDES = {
 my6: ["REG中心・BIGも補助", "myjuggler6", "REGの設定差が大きい。BIGにも設定差があるため両者を分けて読む。", "Vと同じ登録ボーナス基準でも、ブドウの参考値をVIへ流用しない。"],
 my5: ["REG中心・ブドウは参考", "myjuggler5", "REGを中心に、BIGと着席後のブドウも別々に確認する。", "ブドウの隣接設定差は小さく、短期の実測値だけで設定を特定できない。", "https://1geki.jp/slot/s_myj5/4/"],
 neoim: ["REG中心・設定6のブドウに注意", "neoimjugglerex", "設定3〜4のREG差は小さい。登録参考系列では設定5・6のREGが同じため、REGだけでは両者を区別できない。", "ブドウ全設定値は旧アイム由来の参考系列。ネオアイム固有の全設定値ではない。", "https://1geki.jp/slot/s_nijex/s_nijex-4-branch/"],
 im: ["REG中心・設定6のブドウに注意", "imjugglerex2020", "登録値では設定5・6のREGが同じ。ブドウ参考値は設定6の差が比較的大きい。", "設定1〜5のブドウ差は小さく、ブドウだけで細かい設定を決められない。", "https://1geki.jp/slot/s_nijex/4/"],
 funky2: ["REG中心・BIGにも設定差", "funkyjuggler2", "REGだけでなく設定6と低設定のBIG差も確認できる。ブドウは参考値として併用できる。", "BIGの一時的な偏りや合算だけでは設定は確定しない。", "https://1geki.jp/slot/s_funkyjuggler2/4/"],
 happy3: ["REG中心・BIGも補助", "happyjugglerv3", "REGの設定差を中心に、BIGの設定差も考慮する。", "ブドウの全設定比較値は未採用。高設定のボーナス下振れと低設定の上振れは重なる。"],
 gogo3: ["REG中心・BIG差が小さい", "gogojuggler3", "登録値ではBIGの設定差が小さく、REGの差がより大きい。", "設定5・6はBIGとREGの登録値が同一設定内で等しいが、実測回数まで等しくなるわけではない。"],
 girls: ["REG中心・BIGも補助", "jugglergirlsss", "REGを優先しつつ、設定6と低設定のBIG差も確認する。", "設定4〜5のREG差は小さいため、細かな設定区別には不確実性が残る。"],
 mr: ["REG中心・BIG差が小さい", "mrjuggler", "REGの設定差がBIGより大きい。BIGの下振れだけで低設定と判断できない。", "設定5・6の差は小さい。ブドウ全設定値は未採用で、REGの上振れだけでも設定は確定しない。"],
 ultra: ["REG中心・BIGにも設定差", "ultramiraclejuggler", "REGの設定差に加え、BIGも設定1〜6で差があるため両方を確認する。", "BIGが多いだけで高設定と確定できず、ブドウの全設定比較値も未採用。"]
};
const fmt = x => Number.isFinite(x) ? "1/" + x.toFixed(1) : "—";
const ratio = (a,b) => a/b;
const star = n => n == null ? "未評価" : "★".repeat(n)+"☆".repeat(5-n)+" ("+n+"/5)";
const heading = s => "<h3>"+s+"</h3>";
const rate = row => 1/(1/row.b+1/row.r);
export function guideModel(key,m) {
 if (!m.settings || !GUIDES[key]) return null;
 const [type,slug,tip,caution,grapeSource] = GUIDES[key];
 const rows=m.settings;
 const first=rows[0],last=rows[rows.length-1];
 const bRatio=ratio(first.b,last.b),rRatio=ratio(first.r,last.r);
 const hasG=rows.every(x=>Number.isFinite(x.g));
 const gRatio=hasG?ratio(first.g,last.g):null;
 const ratings=[
  ["REG",rRatio>=1.5?5:4,"設定1→6の発生確率 "+rRatio.toFixed(2)+"倍。総REGを使用。"],
  ["BIG",bRatio>=1.2?3:2,"設定1→6の発生確率 "+bRatio.toFixed(2)+"倍。"],
  ["合算",3,"BIGとREGの合計。独立した証拠ではない。"],
  ["ブドウ",hasG?2:null,hasG?"参考値・頻度・計測誤差を考慮。"+m.grapeNote:m.grapeNote],
  ["単独REG",null,"設定別データ未採用。"],
  ["重複REG",null,"設定別データ未採用。"]
 ];
 return {type,slug,tip,caution,grapeSource,rows,hasG,gRatio,ratings};
}
export function renderMachineGuide(root,key,m) {
 const d=guideModel(key,m);
 if (!d) {root.textContent="その他：機種固有の設定別データがないため、ガイドは表示できません。";return;}
 const {rows,hasG}=d;
 const chart=(label,denom)=>{
  const base=denom(rows[0]),values=rows.map(x=>base/denom(x)),max=Math.max(...values);
  return '<div class="mg-chart"><strong>'+label+'</strong>'+values.map((v,i)=>'<div class="mg-chart-row"><span>設定'+rows[i].s+'</span><div class="mg-track" aria-hidden="true"><div class="mg-fill" style="width:'+(100*v/max).toFixed(2)+'%"></div></div><span>'+v.toFixed(2)+'倍</span></div>').join("")+'</div>';
 };
 const samples=[1000,3000].map(n=>{const a=n/rows[0].r,b=n/rows[5].r;const sd=Math.sqrt(b*(1-1/rows[5].r));return '<li>'+n+'G：REG期待回数 設定1 '+a.toFixed(1)+'回 / 設定6 '+b.toFixed(1)+'回（設定6の標準偏差 約'+sd.toFixed(1)+'回）</li>';}).join("");
 root.innerHTML=heading(m.name)+'<p><strong>'+d.type+'</strong></p>'
 +heading("判別重要度")+'<p class="smallnote">説明用の5段階評価。自動判定の重みではありません。</p>'
 +d.ratings.map(([label,n,reason])=>'<div class="mg-rating"><strong>'+label+'</strong><span class="mg-stars">'+star(n)+'</span><small>'+reason+'</small></div>').join("")
 +heading("判別のコツ")+'<p>'+d.tip+'</p>'+heading("注意点")+'<p>'+d.caution+'</p>'
 +heading("設定別スペック")+'<div class="mg-table-wrap"><table class="mg-table"><thead><tr><th scope="col">設定</th><th scope="col">BIG</th><th scope="col">REG</th><th scope="col">合算</th><th scope="col">ブドウ*</th></tr></thead><tbody>'
 +rows.map(x=>'<tr><th scope="row">'+x.s+'</th><td>'+fmt(x.b)+'</td><td>'+fmt(x.r)+'</td><td>'+fmt(rate(x))+'</td><td>'+fmt(x.g)+'</td></tr>').join("")
 +'</tbody></table></div><p class="smallnote">合算は登録BIG/REGから算出。*ブドウは非公式参考値、—は未採用。</p>'
 +heading("設定差グラフ")+'<p class="smallnote">各項目の設定1を1.00倍とした発生確率比。棒は項目内の最大値を基準に表示。</p>'
 +chart("REG",x=>x.r)+chart("BIG",x=>x.b)+(hasG?chart("ブドウ（参考）",x=>x.g):"")
 +heading("試行数と不確実性")+'<ul>'+samples+'</ul><p>独立試行を仮定した理論例。標準偏差はばらつきの目安で、特定G数で設定が確定するわけではありません。</p>'
 +heading("出典")+'<p><a href="https://www.kitadenshi.co.jp/slot/'+d.slug+'/" target="_blank" rel="noopener noreferrer">北電子公式製品情報</a></p>'
 +(d.grapeSource?'<p><a href="'+d.grapeSource+'" target="_blank" rel="noopener noreferrer">ブドウ参考資料（一撃）</a></p>':"")
 +(key==="neoim"?'<p><a href="https://1geki.jp/slot/s_nijex/4/" target="_blank" rel="noopener noreferrer">旧アイム参考系列（一撃）</a></p>':"")
 +'<p><a href="https://github.com/keiyu-per/juggler-analyzer/blob/main/docs/DATA_SOURCES.md" target="_blank" rel="noopener noreferrer">登録データの出典・採用方針</a></p><p class="smallnote">ガイド作成日：2026-11-28。数値はアプリ登録基準値を共用。</p>';
}
