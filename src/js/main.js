// src/js/main.js
import { fetchData, driveImageUrl } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Add skeleton classes to elements that will be loaded
  const elementsToLoad = [
    document.getElementById('hero-name'),
    document.getElementById('hero-role'),
    document.getElementById('hero-desc'),
    document.getElementById('status-role'),
    document.getElementById('status-company'),
    document.getElementById('status-location'),
    document.getElementById('status-skills')
  ];

  elementsToLoad.forEach(el => {
    if(el) el.classList.add('skeleton');
  });

  // Fetch data
  const configData = await fetchData('get_config');
  
  if (configData && configData.length > 0) {
    // Convert config array to a key-value object
    const config = {};
    configData.forEach(item => {
      config[item.Key] = item.Value;
    });

    // Populate data
    updateElement('hero-name', config['HeroName']);
    updateElement('hero-role', config['HeroRole']);
    updateElement('hero-desc', config['HeroDesc']);
    updateElement('status-role', config['StatusRole']);
    updateElement('status-company', config['StatusCompany']);
    updateElement('status-location', config['StatusLocation']);
    updateElement('status-skills', config['StatusSkills']);

    // Update Image
    if (config['HeroImageDriveID']) {
      const img = document.getElementById('hero-image');
      if (img) {
        img.src = driveImageUrl(config['HeroImageDriveID']);
      }
    }
  }

  // Remove skeletons
  elementsToLoad.forEach(el => {
    if(el) el.classList.remove('skeleton');
  });
});

function updateElement(id, value) {
  const el = document.getElementById(id);
  if (el && value) {
    // Simple way to handle <br/> tags in Name
    el.innerHTML = value.replace(/\n/g, '<br/>');
  }
}
