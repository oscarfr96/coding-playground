import React, {useId, useRef, useEffect, useState} from 'react'

const CodeCell=React.lazy(()=>import('./CodeCell'))
const fmt=(n,digits=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:digits})
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length
const sigmoid=z=>1/(1+Math.exp(-z))

function Range({label,value,onChange,min,max,step=1,unit=''}) {
  return <label className="model-range"><span>{label}<strong>{fmt(value,3)} {unit}</strong></span><input type="range" min={min} max={max} step={step} value={value} onChange={event=>onChange(Number(event.target.value))}/></label>
}
function Metrics({items}) {
  return <dl className="model-metrics" aria-live="polite">{items.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}
function PythonExample({name,code,explanation}) {
  const [open,setOpen]=useState(false)
  return <details className="model-python" onToggle={event=>setOpen(event.currentTarget.open)}><summary>Ver y ejecutar el cálculo en Python</summary>
    {open&&<React.Suspense fallback={<pre>{code}</pre>}><CodeCell name={name} caption="Cálculo con los valores seleccionados" code={code} explanation={explanation}/></React.Suspense>}
  </details>
}
function Plot({xmin,xmax,ymin,ymax,xticks,yticks,xlabel,ylabel,label,children}) {
  const host=useRef(null)
  const [width,setWidth]=useState(600)
  const id=useId().replaceAll(':','')
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setWidth(Math.max(200,Math.round(entry.contentRect.width))))
    observer.observe(host.current)
    return ()=>observer.disconnect()
  },[])
  const left=53,right=width-18,top=30,bottom=246
  const x=value=>left+(value-xmin)/(xmax-xmin)*(right-left)
  const y=value=>bottom-(value-ymin)/(ymax-ymin)*(bottom-top)
  return <div ref={host} className="model-plot"><svg viewBox={'0 0 '+width+' 290'} role="img" aria-label={label}>
    <defs><clipPath id={id}><rect x={left} y={top} width={right-left} height={bottom-top}/></clipPath></defs>
    <text x={left} y="15" className="plot-label">{ylabel}</text>
    {yticks.map(value=><g key={value}><path d={'M'+left+' '+y(value)+'H'+right} className="plot-grid"/><text x={left-8} y={y(value)+4} textAnchor="end" className="plot-tick">{fmt(value,1)}</text></g>)}
    <path d={'M'+left+' '+top+'V'+bottom+'H'+right} className="plot-axis"/>
    {xticks.map(value=><text key={value} x={x(value)} y={bottom+19} textAnchor="middle" className="plot-tick">{fmt(value,1)}</text>)}
    <text x={(left+right)/2} y="284" textAnchor="middle" className="plot-label">{xlabel}</text>
    <g clipPath={'url(#'+id+')'}>{children({x,y})}</g>
  </svg></div>
}
function Frame({title,type,children}) {
  return <figure className={'model-visual model-demo-'+type}><figcaption>{title}</figcaption>{children}</figure>
}

const areas=[40,60,80,100,120]
const prices=[110,145,190,220,265]
function Line() {
  const [slope,setSlope]=useState(1.2)
  const [intercept,setIntercept]=useState(60)
  const pred=areas.map(area=>intercept+slope*area)
  const mse=mean(prices.map((price,i)=>(price-pred[i])**2))
  const plotMin=Math.floor((Math.min(0,intercept)-20)/50)*50
  const plotMax=Math.ceil((Math.max(...prices,intercept+140*slope)+20)/50)*50
  function fit() {
    const mx=mean(areas),my=mean(prices)
    const beta=areas.reduce((sum,area,i)=>sum+(area-mx)*(prices[i]-my),0)/areas.reduce((sum,area)=>sum+(area-mx)**2,0)
    setSlope(beta);setIntercept(my-beta*mx)
  }
  const code=`import numpy as np
X = np.array([40, 60, 80, 100, 120])
Y_real = np.array([110, 145, 190, 220, 265])
m = ${slope}
b = ${intercept}
Y_pred = m * X + b
print("Residuos:", (Y_real - Y_pred).round(2))
print("MSE:", np.mean((Y_real - Y_pred)**2).round(3))
print("RMSE:", np.sqrt(np.mean((Y_real - Y_pred)**2)).round(3))`
  return <Frame title="Una recta y cinco viviendas" type="line">
    <div className="model-controls"><Range label="Pendiente m" value={slope} onChange={setSlope} min={0} max={4} step={0.025} unit="k€/m²"/><Range label="Término independiente b" value={intercept} onChange={setIntercept} min={-50} max={150} unit="k€"/></div>
    <div className="model-expression">Y = {fmt(slope,3)}X{intercept<0?' − ':' + '}{fmt(Math.abs(intercept))} <button onClick={fit}>Ajustar por mínimos cuadrados</button></div>
    <Plot xmin={0} xmax={140} ymin={plotMin} ymax={plotMax} xticks={[0,70,140]} yticks={[plotMin,(plotMin+plotMax)/2,plotMax]} xlabel="Superficie (m²)" ylabel="Precio (k€)" label={'Recta con pendiente '+slope+' e intercepto '+intercept+'. MSE '+fmt(mse)}>
      {({x,y})=><><path d={'M'+x(0)+' '+y(intercept)+'L'+x(140)+' '+y(intercept+140*slope)} className="model-line"/>{areas.map((area,i)=><g key={area}><line x1={x(area)} x2={x(area)} y1={y(prices[i])} y2={y(pred[i])} className="model-residual"/><circle cx={x(area)} cy={y(prices[i])} r="4" className="model-point"/><circle cx={x(area)} cy={y(pred[i])} r="3" className="model-estimate"/></g>)}</>}
    </Plot>
    <p className="model-caption">Puntos rellenos, precios observados. Círculos huecos, predicciones. Segmentos verticales, residuos.</p>
    <Metrics items={[['MSE',fmt(mse)+' k€²'],['RMSE',fmt(Math.sqrt(mse))+' k€']]}/>
    <PythonExample name="recta-interactiva" explanation={`Para la primera casa, la recta estima ${fmt(pred[0])} k€ y el precio observado es 110 k€. De ahí el primer residuo, ${fmt(prices[0]-pred[0])} k€. El MSE promedia los cuadrados de los cinco residuos. Su raíz vuelve a expresarse en k€.`} code={code}/>
  </Frame>
}
function Squared() {
  const [last,setLast]=useState(500)
  const observed=[100,200,300,400],pred=[90,220,250,last]
  const errors=observed.map((value,i)=>value-pred[i])
  const mse=mean(errors.map(value=>value**2))
  const code=`import numpy as np
y = np.array([100, 200, 300, 400])
pred = np.array([90, 220, 250, ${last}])
error = y - pred
print("Errores:", error)
print("Cuadrados:", error**2)
print("MSE:", np.mean(error**2))`
  return <Frame title="Cuánto pesa cada error" type="squared">
    <Range label="Última predicción" value={last} onChange={setLast} min={300} max={550} step={10} unit="ventas"/>
    <div className="model-table"><table><thead><tr><th>Real</th><th>Predicción</th><th>Residuo</th><th>Error²</th></tr></thead><tbody>{observed.map((value,i)=><tr key={i}><td>{value}</td><td>{pred[i]}</td><td>{errors[i]}</td><td><span className="error-contribution" style={{width:Math.max(1,errors[i]**2/22500*100)+'%'}}/>{fmt(errors[i]**2)}</td></tr>)}</tbody></table></div>
    <Metrics items={[['Suma de cuadrados',fmt(mse*4)],['MSE',fmt(mse)],['RMSE',fmt(Math.sqrt(mse))+' ventas']]}/>
    <PythonExample name="error-cuadratico" explanation={`El último residuo vale 400 − ${last} = ${errors[3]}. Aporta ${fmt(errors[3]**2)} a la suma de cuadrados. Al sumar las cuatro aportaciones y dividir entre cuatro sale ${fmt(mse)}.`} code={code}/>
  </Frame>
}
function Variance() {
  const [scale,setScale]=useState(1)
  const [bias,setBias]=useState(0)
  const values=[-20,-10,0,10,20].map(value=>100+scale*value)
  const variance=mean(values.map(value=>(value-100)**2))
  const mse=mean(values.map(value=>(value-(100+bias))**2))
  return <Frame title="Dispersión alrededor de la media" type="variance">
    <div className="model-controls"><Range label="Dispersión relativa" value={scale} onChange={setScale} min={1} max={3} unit="×"/><Range label="Desplazar predicción constante" value={bias} onChange={setBias} min={-40} max={40} step={5}/></div>
    <Plot xmin={0} xmax={6} ymin={0} ymax={200} xticks={[1,3,5]} yticks={[0,100,200]} xlabel="Observación" ylabel="Cantidad" label={'Media 100, varianza '+variance+' y predicción constante '+(100+bias)}>
      {({x,y})=><><path d={'M'+x(0)+' '+y(100)+'H'+x(6)} className="model-reference"/><path d={'M'+x(0)+' '+y(100+bias)+'H'+x(6)} className="model-line"/>{values.map((value,i)=><g key={i}><line x1={x(i+1)} x2={x(i+1)} y1={y(value)} y2={y(100+bias)} className="model-residual"/><circle cx={x(i+1)} cy={y(value)} r="4" className="model-point"/></g>)}</>}
    </Plot>
    <p className="model-caption">Línea discontinua, media 100. Línea continua, predicción constante {100+bias}. Usamos divisor n.</p>
    <Metrics items={[['Varianza de y',fmt(variance)],['MSE',fmt(mse)],['Identidad de este ejemplo',fmt(variance)+' + ('+bias+')² = '+fmt(mse)]]}/>
    <PythonExample name="varianza-mse" explanation={`La varianza mide las distancias cuadráticas a 100, la media de estas cinco cifras. Usar ${100+bias} como predicción suma (${bias})² a esa varianza y da un MSE de ${fmt(mse)}.`} code={`import numpy as np
y = np.array(${JSON.stringify(values)})
pred = ${100+bias}
print("Varianza (ddof=0):", np.var(y))
print("MSE:", np.mean((y - pred)**2))`}/>
  </Frame>
}
function Multiple() {
  const [area,setArea]=useState(80),[rooms,setRooms]=useState(3)
  const prediction=20+2*area+15*rooms
  return <Frame title="La contribución de cada característica" type="multiple">
    <div className="model-controls"><Range label="Superficie" value={area} onChange={setArea} min={40} max={150} step={5} unit="m²"/><Range label="Habitaciones" value={rooms} onChange={setRooms} min={1} max={5}/></div>
    <div className="model-expression">Y = 2 × {area} + 15 × {rooms} + 20 = {prediction}</div>
    <div className="contribution-list">{[['Término b',20],['Superficie · 2 × '+area,2*area],['Habitaciones · 15 × '+rooms,15*rooms]].map(([label,value])=><div key={label}><span>{label}</span><i style={{width:(value/300*100)+'%'}}/><strong>{value} k€</strong></div>)}</div>
    <Plot xmin={30} xmax={160} ymin={0} ymax={420} xticks={[40,100,150]} yticks={[0,200,400]} xlabel="Superficie (m²)" ylabel="Precio (k€)" label={'Predicción de '+prediction+' k€ para '+area+' m² y '+rooms+' habitaciones'}>
      {({x,y})=><>{[1,5].map(n=><path key={n} d={'M'+x(30)+' '+y(20+60+15*n)+'L'+x(160)+' '+y(20+320+15*n)} className="model-reference"/>)}<path d={'M'+x(30)+' '+y(20+60+15*rooms)+'L'+x(160)+' '+y(20+320+15*rooms)} className="model-line"/><circle cx={x(area)} cy={y(prediction)} r="5" className="model-point"/></>}
    </Plot>
    <p className="model-caption">Cada recta es un corte del plano a un número fijo de habitaciones. La coloreada usa {rooms}. Las referencias usan una y cinco.</p>
    <Metrics items={[['Predicción',prediction+' k€'],['Un m² adicional', '+2 k€, con habitaciones fijas']]}/>
    <PythonExample name="coeficientes-multiples" explanation={`El precio parte de 20 k€. La superficie aporta ${2*area} k€ y las habitaciones añaden ${15*rooms} k€. Las tres cantidades suman ${prediction} k€.`} code={`m1, m2, b = 2, 15, 20
superficie = ${area}
habitaciones = ${rooms}
Y = m1*superficie + m2*habitaciones + b
print(Y, "k€")`}/>
  </Frame>
}
function Split() {
  const [percent,setPercent]=useState(20)
  return <Frame title="Separar antes de aprender" type="split">
    <Range label="Porcentaje reservado para test" value={percent} onChange={setPercent} min={10} max={40} step={5} unit="%"/>
    <div className="split-dots" role="img" aria-label={(100-percent)+' observaciones de train y '+percent+' de test'}>{Array.from({length:100},(_,i)=><span key={i} data-test={(i*37)%100<percent}/>)}</div>
    <div className="split-legend"><span>Entrenamiento · {100-percent} filas</span><span>Test · {percent} filas</span></div>
    <div className="split-process"><div><strong>Train</strong><span>Ajustar transformaciones y modelo</span><code>fit(X_train, y_train)</code></div><div><strong>Test reservado</strong><span>Estimar el rendimiento final</span><code>predict(X_test)</code></div></div>
    <p className="model-caption">Cien observaciones didácticas. La figura ilustra los tamaños de las particiones. El código imprime sus tamaños usando scikit-learn.</p>
    <PythonExample name="division-dataset" explanation={`Hay cien filas, así que reservar el ${percent} % deja exactamente ${percent} en prueba y ${100-percent} para aprender. La semilla fija qué filas caen en cada grupo.`} code={`import numpy as np
from sklearn.model_selection import train_test_split
X = np.arange(100).reshape(-1, 1)
y = np.arange(100)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=${percent/100}, random_state=42)
print("Train:", len(X_train), "Test:", len(X_test))`}/>
  </Frame>
}
function Sigmoid() {
  const [intercept,setIntercept]=useState(-4)
  const [beta,setBeta]=useState(.8)
  const [hours,setHours]=useState(7)
  const z=intercept+beta*hours,p=sigmoid(z)
  const derivative=beta*p*(1-p)
  const points=Array.from({length:101},(_,i)=>[i/10,sigmoid(intercept+beta*i/10)])
  return <Frame title="De una puntuación a una probabilidad" type="sigmoid">
    <div className="model-controls"><Range label="Término independiente b" value={intercept} onChange={setIntercept} min={-8} max={2} step={.5}/><Range label="Coeficiente m" value={beta} onChange={setBeta} min={-2} max={2} step={.1}/><Range label="Horas de estudio X" value={hours} onChange={setHours} min={0} max={10} step={.5}/></div>
    <div className="model-expression">z = {fmt(beta)} × {fmt(hours)}{intercept<0?' − ':' + '}{fmt(Math.abs(intercept))} = {fmt(z)}</div>
    <Plot xmin={0} xmax={10} ymin={0} ymax={1} xticks={[0,5,10]} yticks={[0,.5,1]} xlabel="Horas" ylabel="P(clase 1)" label={'Sigmoide. Para '+hours+' horas, probabilidad '+p}>
      {({x,y})=><><path d={'M'+x(0)+' '+y(.5)+'H'+x(10)} className="model-reference"/><polyline points={points.map(([a,b])=>x(a)+','+y(b)).join(' ')} className="model-line"/><line x1={x(hours)} x2={x(hours)} y1={y(0)} y2={y(p)} className="model-residual"/><line x1={x(hours-1)} y1={y(p-derivative)} x2={x(hours+1)} y2={y(p+derivative)} className="model-tangent"/><circle cx={x(hours)} cy={y(p)} r="5" className="model-point"/></>}
    </Plot>
    <Metrics items={[['Probabilidad aproximada',fmt(p*100)+' %'],['Odds · p/(1−p)',fmt(Math.exp(z))],['Pendiente local mp(1−p)',fmt(beta*p*(1-p),3)]]}/>
    <p className="model-caption">La línea discontinua marca p = 0.5. El tramo melocotón es la tangente en el punto seleccionado. Los coeficientes están elegidos para explorar la fórmula.</p>
    <PythonExample name="probabilidad-sigmoide" explanation={`Con estos valores, la puntuación es ${fmt(z)}. La sigmoide la convierte en una probabilidad del ${fmt(100*p)} %. Las odds dividen la probabilidad de aprobar entre la de suspender. La pendiente local indica cuánto varía p por hora en las inmediaciones de este punto.`} code={`from math import exp
m = ${beta}
b = ${intercept}
X = ${hours}
z = m * X + b
p = 1 / (1 + exp(-z))
print("p:", round(p, 4))
print("Odds:", round(exp(z), 4))
print("Pendiente local:", round(m * p * (1-p), 4))`}/>
  </Frame>
}
const probabilities=[.05,.15,.25,.35,.45,.55,.65,.75,.85,.95]
const truths=[0,0,1,0,1,0,1,1,1,1]
function Threshold() {
  const [threshold,setThreshold]=useState(.5)
  const pred=probabilities.map(p=>Number(p>=threshold))
  const count=(actual,predicted)=>truths.reduce((sum,value,i)=>sum+Number(value===actual&&pred[i]===predicted),0)
  const tn=count(0,0),fp=count(0,1),fn=count(1,0),tp=count(1,1)
  const precision=tp+fp?tp/(tp+fp):0,recall=tp/(tp+fn)
  const brier=mean(probabilities.map((p,i)=>(truths[i]-p)**2))
  return <Frame title="Una probabilidad, distintas decisiones" type="threshold">
    <Range label="Umbral para predecir clase 1" value={threshold} onChange={setThreshold} min={.01} max={.99} step={.01}/>
    <div className="probability-cases">{probabilities.map((p,i)=><div key={i} data-correct={pred[i]===truths[i]}><strong>{fmt(p)}</strong><span>Real {truths[i]}</span><span>Pred. {pred[i]}</span></div>)}</div>
    <p className="model-caption">Cada ficha muestra p, la etiqueta real y la decisión. Las fichas coloreadas señalan errores.</p>
    <div className="model-table"><table className="confusion-matrix"><caption>Matriz de confusión</caption><thead><tr><th/><th>Predice 0</th><th>Predice 1</th></tr></thead><tbody><tr><th>Real 0</th><td>TN · {tn}</td><td>FP · {fp}</td></tr><tr><th>Real 1</th><td>FN · {fn}</td><td>TP · {tp}</td></tr></tbody></table></div>
    <Metrics items={[['Accuracy',fmt((tn+tp)/10)],['Precision',fmt(precision)],['Recall',fmt(recall)],['Brier de las probabilidades',fmt(brier,4)]]}/>
    <p className="model-caption">El umbral cambia las etiquetas y sus métricas. Las probabilidades siguen siendo las mismas, así que su Brier se mantiene. Precision se muestra como 0 si faltan positivos predichos.</p>
    <PythonExample name="umbral-logistico" explanation={`Con este corte quedan ${tp} aciertos entre ${tp+fp} avisos positivos. ${tp+fp ? `La precisión es ${tp}/${tp+fp}.` : "La celda muestra precisión cero por convenio al faltar avisos positivos."} El recall cuenta esos mismos ${tp} entre los ${tp+fn} positivos reales. El Brier usa las probabilidades anteriores al corte.`} code={`import numpy as np
from sklearn.metrics import confusion_matrix, precision_score, recall_score, brier_score_loss
y = np.array(${JSON.stringify(truths)})
p = np.array(${JSON.stringify(probabilities)})
pred = (p >= ${threshold}).astype(int)
print(confusion_matrix(y, pred, labels=[0, 1]))
print("Precision:", precision_score(y, pred, zero_division=0))
print("Recall:", recall_score(y, pred))
print("Brier:", brier_score_loss(y, p))`}/>
  </Frame>
}
const visuals={line:Line,squared:Squared,variance:Variance,multiple:Multiple,split:Split,sigmoid:Sigmoid,threshold:Threshold}
export default function ModelVisual({type}) {
  const Component=visuals[type]
  return <Component/>
}
