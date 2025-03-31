// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Check if lucide is defined
  if (typeof lucide !== 'undefined') {
    // Initialize Lucide icons
    lucide.createIcons();
    console.log('Lucide icons initialized successfully');
  } else {
    console.error('Lucide library not loaded. Check the script URL.');
    
    // Attempt to load Lucide again with HTTPS
    var script = document.createElement('script');
    script.src = 'https://unpkg.com/lucide@0.485.0/dist/umd/lucide.min.js';
    script.onload = function() {
      console.log('Lucide loaded successfully on second attempt');
      lucide.createIcons();
    };
    script.onerror = function() {
      console.error('Failed to load Lucide on second attempt');
    };
    document.head.appendChild(script);
  }
});
