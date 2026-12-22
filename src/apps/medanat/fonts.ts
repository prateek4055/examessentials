// A failed remote CSS import would reject Vite's lazy route preload.
if (typeof document !== "undefined" && !document.getElementById("medanat-fonts")) {
  const fonts = document.createElement("link");
  fonts.id = "medanat-fonts";
  fonts.rel = "stylesheet";
  fonts.href = "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800;900&family=Nunito:wght@500;600;700;800;900&display=swap";
  document.head.appendChild(fonts);
}
