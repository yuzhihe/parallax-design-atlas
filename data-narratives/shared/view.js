fetch('example.json')
  .then(response => {
    if (!response.ok) throw new Error('Example unavailable');
    return response.json();
  })
  .then(spec => {
    const view = new vega.View(vega.parse(spec)).initialize('#view').hover();
    return view.runAsync();
  })
  .catch(() => {
    const error = document.getElementById('error');
    error.hidden = false;
    error.textContent = 'This example could not be loaded.';
  });
