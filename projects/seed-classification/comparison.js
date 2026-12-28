(() => {
  const records = JSON.parse(document.getElementById("experiment-results").textContent)
  const labels = ["Aduki bean","Brown bean","Chickpea","Green pea","Kidney bean","Lentil","Marrowfat pea","White bean"]
  const abbr = ["Ad","Br","Ch","Gr","Ki","Le","Ma","Wh"]
  const models = ["Decision tree","5-nearest neighbors","Gaussian naïve Bayes","RBF support vector machine"]
  const features = ["color only","shape only","color + shape","PCA on color + shape"]
  const split = document.getElementById("split")
  const buttons = [...document.querySelectorAll("#scores button")]
  const matrix = document.getElementById("matrix")
  let active = 2
  function update(){
    const entries = records[split.value].flat()
    buttons.forEach((el, index) => {
      el.textContent = entries[index].acc.toFixed(2) + "%"
      el.setAttribute("aria-label", models[Math.floor(index/4)] + ", " + features[index%4] + ", " + el.textContent)
      el.setAttribute("aria-pressed", String(index === active))
    })
    const {cm, acc, correct, f1} = entries[active]
    const count = cm.flat().reduce((a,b)=>a+b,0)
    const name = models[Math.floor(active/4)] + " · " + features[active%4]
    document.getElementById("selected").textContent = name
    document.getElementById("measures").textContent = correct + " / " + count + " correct · " + acc.toFixed(2) + "% accuracy · Macro F1 " + f1.toFixed(4)
    const mistakes = []
    matrix.replaceChildren()
    matrix.setAttribute("aria-label",name+" confusion matrix")
    const header = matrix.createTHead().insertRow()
    for (const [i,v] of ["True / Pred.",...abbr].entries()){
      const th = document.createElement("th")
      th.scope = "col"
      th.textContent = v
      if(i) {
        th.title = labels[i-1]
        th.setAttribute("aria-label", "Predicted " + labels[i-1])
      }
      header.append(th)
    }
    const body = matrix.createTBody()
    cm.forEach((row,i) => {
      const tr = body.insertRow()
      const th = document.createElement("th")
      th.scope = "row"
      th.textContent = labels[i]
      tr.append(th)
      row.forEach((n,j) => {
        const td = tr.insertCell()
        td.textContent = n || "·"
        td.className = n ? i === j ? "hit" : "miss" : ""
        td.title = labels[i] + " → " + labels[j] + " (" + n + ")"
        td.setAttribute("aria-label", td.title)
        if (n && i !== j) mistakes.push({n, title:td.title})
      })
    })
    mistakes.sort((a,b)=>b.n-a.n)
    document.getElementById("mistakes").textContent = mistakes.length ?
      (mistakes.length>3 ? "Most frequent errors — " : "Errors — ") + mistakes.slice(0,3).map(e=>e.title).join(" · ") : "All predictions were correct."
  }
  buttons.forEach((el,i) => el.addEventListener("click",()=>{active=i; update()}))
  split.addEventListener("change",update)
  update()
})()
