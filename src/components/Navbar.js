export function createNavbar() {
    const nav = document.createElement('div')
  
    nav.className = 'navbar'
  
    nav.innerHTML = `
      <a href="#home">Home</a>
      <a href="#solar">Solar System</a>
      <a href="#galaxy">Galaxy</a>
      <a href="#earth">Earth</a>
    `
  
    document.body.appendChild(nav)
  }