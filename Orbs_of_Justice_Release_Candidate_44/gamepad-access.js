/* A denied or unavailable controller must never stop menus or gameplay. */
window.readGamepads=function(){try{return navigator.getGamepads?.()||[];}catch{return [];}};
