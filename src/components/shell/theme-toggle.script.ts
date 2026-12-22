/** Runs before first paint so a saved theme never flashes. */
export const themeScript = `try{var t=localStorage.getItem("icp-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;
