import * as topojson from 'topojson-client';
import world from 'world-atlas/countries-110m.json';

// High-resolution texture generation for geographic data
export class HighResolutionGeography {
  private static instance: HighResolutionGeography;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 4096;  // High resolution
  private height = 2048;

  private constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d')!;
  }

  static getInstance(): HighResolutionGeography {
    if (!HighResolutionGeography.instance) {
      HighResolutionGeography.instance = new HighResolutionGeography();
    }
    return HighResolutionGeography.instance;
  }

  // Convert lat/lng to canvas coordinates
  private latLngToCanvas(lat: number, lng: number): { x: number; y: number } {
    const x = ((lng + 180) / 360) * this.width;
    const y = ((90 - lat) / 180) * this.height;
    return { x, y };
  }

  // Generate detailed Earth texture with coastlines and geographic features
  generateDetailedEarthTexture(): HTMLCanvasElement {
    // Clear canvas with ocean base
    this.ctx.fillStyle = '#0a1929'; // Very dark ocean
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Add ocean depth gradient
    const oceanGradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    oceanGradient.addColorStop(0, '#0d1b2a');   // Deep ocean north
    oceanGradient.addColorStop(0.5, '#0a1929');  // Mid ocean
    oceanGradient.addColorStop(1, '#0f2744');   // Deep ocean south
    this.ctx.fillStyle = oceanGradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw detailed continents using geographic data
    this.drawContinents();

    // Add geographic details
    this.addGeographicDetails();

    // Add coastal effects
    this.addCoastalEffects();

    // Add noise and texture
    this.addNaturalTexture();

    return this.canvas;
  }

  private drawContinents(): void {
    const countries = topojson.feature(world, world.objects.countries) as any;

    // Draw each country with realistic colors
    countries.features.forEach((country: any) => {
      this.drawCountry(country);
    });

    // Add larger landmasses for better visibility
    this.drawMajorLandmasses();
  }

  private drawCountry(country: any): void {
    const regionColors = this.getRegionalColors(country.properties?.NAME || 'Unknown');

    this.ctx.fillStyle = regionColors.landColor;
    this.ctx.strokeStyle = regionColors.borderStyle;
    this.ctx.lineWidth = 0.5;

    if (country.geometry.type === 'Polygon') {
      this.drawPolygon(country.geometry.coordinates[0]);
    } else if (country.geometry.type === 'MultiPolygon') {
      country.geometry.coordinates.forEach((polygon: any) => {
        this.drawPolygon(polygon[0]);
      });
    }
  }

  private drawPolygon(coordinates: number[][]): void {
    this.ctx.beginPath();
    coordinates.forEach(([lng, lat], index) => {
      const point = this.latLngToCanvas(lat, lng);
      if (index === 0) {
        this.ctx.moveTo(point.x, point.y);
      } else {
        this.ctx.lineTo(point.x, point.y);
      }
    });
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();
  }

  private drawMajorLandmasses(): void {
    // Draw enhanced continental shapes for better visibility
    this.drawNorthAmerica();
    this.drawSouthAmerica();
    this.drawAfrica();
    this.drawEurope();
    this.drawAsia();
    this.drawAustralia();
    this.drawAntarctica();
  }

  private drawNorthAmerica(): void {
    const ctx = this.ctx;

    // Main landmass with more accurate shape
    ctx.fillStyle = '#2d5a2d';
    ctx.beginPath();

    // Approximate North America boundary with more detail
    const naPoints = [
      [-170, 70], [-140, 70], [-120, 65], [-100, 60], [-80, 50],
      [-70, 45], [-80, 40], [-90, 30], [-100, 25], [-110, 20],
      [-120, 15], [-125, 30], [-130, 40], [-140, 50], [-160, 60],
      [-170, 70]
    ];

    naPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();

    // Add Alaska
    this.drawAlaska();

    // Add Greenland
    this.drawGreenland();
  }

  private drawSouthAmerica(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#4a7c4a';
    ctx.beginPath();

    // More detailed South America shape
    const saPoints = [
      [-80, 10], [-70, 5], [-65, 0], [-60, -5], [-55, -10],
      [-50, -15], [-45, -20], [-40, -25], [-35, -30], [-40, -35],
      [-45, -40], [-50, -45], [-55, -50], [-60, -45], [-65, -30],
      [-70, -20], [-75, -10], [-80, 0], [-80, 10]
    ];

    saPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawAfrica(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#d4a574';
    ctx.beginPath();

    // Detailed Africa shape
    const africaPoints = [
      [-20, 35], [-10, 30], [0, 25], [10, 20], [20, 15],
      [30, 10], [40, 5], [50, 0], [45, -10], [40, -20],
      [35, -30], [30, -35], [25, -30], [20, -25], [15, -20],
      [10, -15], [5, -10], [0, -5], [-5, 0], [-10, 5],
      [-15, 15], [-20, 25], [-20, 35]
    ];

    africaPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();

    // Add Madagascar
    ctx.fillStyle = '#c19660';
    ctx.beginPath();
    const madagascarPoints = [
      [42, -12], [46, -14], [48, -18], [46, -24], [44, -26], [42, -24], [40, -20], [42, -12]
    ];

    madagascarPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawEurope(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#3d6e3d';
    ctx.beginPath();

    // Detailed Europe shape
    const europePoints = [
      [-10, 70], [0, 65], [10, 60], [20, 55], [30, 50], [40, 45],
      [35, 40], [30, 35], [20, 40], [10, 45], [0, 50], [-5, 55], [-10, 70]
    ];

    europePoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawAsia(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#b87c4c';
    ctx.beginPath();

    // Detailed Asia shape
    const asiaPoints = [
      [40, 70], [60, 65], [80, 60], [100, 55], [120, 50], [140, 45],
      [160, 40], [180, 30], [170, 20], [160, 10], [150, 0], [140, -10],
      [130, 0], [120, 10], [110, 20], [100, 30], [90, 40], [80, 50],
      [70, 60], [60, 65], [50, 70], [40, 70]
    ];

    asiaPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawAustralia(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#c4915c';
    ctx.beginPath();

    // Detailed Australia shape
    const ausPoints = [
      [110, -10], [120, -15], [130, -20], [140, -25], [150, -30],
      [145, -35], [135, -40], [125, -35], [115, -30], [110, -20], [110, -10]
    ];

    ausPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawAntarctica(): void {
    const ctx = this.ctx;

    ctx.fillStyle = '#e8f4f8';
    ctx.beginPath();

    // Antarctica as detailed shape
    for (let angle = 0; angle < Math.PI * 2; angle += 0.1) {
      const lat = -75 + Math.sin(angle * 3) * 5;
      const lng = (angle * 180 / Math.PI) - 180;
      const point = this.latLngToCanvas(lat, lng);

      if (angle === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }

    ctx.closePath();
    ctx.fill();
  }

  private drawAlaska(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#2d5a2d';

    ctx.beginPath();
    const alaskaPoints = [
      [-170, 70], [-150, 65], [-140, 60], [-150, 55], [-160, 60], [-170, 70]
    ];

    alaskaPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private drawGreenland(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#e8f0e8';

    ctx.beginPath();
    const greenlandPoints = [
      [-50, 85], [-40, 80], [-35, 70], [-40, 65], [-45, 70], [-50, 85]
    ];

    greenlandPoints.forEach(([lng, lat], i) => {
      const point = this.latLngToCanvas(lat, lng);
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });

    ctx.closePath();
    ctx.fill();
  }

  private getRegionalColors(countryName: string): { landColor: string; borderStyle: string } {
    const regionColors: Record<string, { landColor: string; borderStyle: string }> = {
      // North America
      'United States': { landColor: '#2d5a2d', borderStyle: '#1a3d1a' },
      'Canada': { landColor: '#3d6a3d', borderStyle: '#2a4d2a' },
      'Mexico': { landColor: '#5a7a5a', borderStyle: '#4a6a4a' },

      // South America
      'Brazil': { landColor: '#4a7c4a', borderStyle: '#3a6c3a' },
      'Argentina': { landColor: '#6a8c6a', borderStyle: '#5a7c5a' },

      // Africa
      'Egypt': { landColor: '#d4a574', borderStyle: '#c49564' },
      'South Africa': { landColor: '#c49564', borderStyle: '#b48554' },

      // Europe
      'France': { landColor: '#3d6e3d', borderStyle: '#2d5e2d' },
      'Germany': { landColor: '#4d7e4d', borderStyle: '#3d6e3d' },
      'United Kingdom': { landColor: '#5d8e5d', borderStyle: '#4d7e4d' },

      // Asia
      'China': { landColor: '#b87c4c', borderStyle: '#a86c3c' },
      'India': { landColor: '#c88c5c', borderStyle: '#b87c4c' },
      'Russia': { landColor: '#a86c3c', borderStyle: '#985c2c' },

      // Oceania
      'Australia': { landColor: '#c4915c', borderStyle: '#b4814c' }
    };

    return regionColors[countryName] || { landColor: '#6a8c6a', borderStyle: '#5a7c5a' };
  }

  private addGeographicDetails(): void {
    // Add mountain ranges
    this.addMountainRanges();

    // Add deserts
    this.addDeserts();

    // Add forests
    this.addForests();
  }

  private addMountainRanges(): void {
    const ctx = this.ctx;

    // Add Himalayas
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(this.width * 0.7, this.height * 0.25, this.width * 0.15, this.height * 0.05);

    // Add Andes
    ctx.fillRect(this.width * 0.15, this.height * 0.4, this.width * 0.02, this.height * 0.3);

    // Add Rockies
    ctx.fillRect(this.width * 0.2, this.height * 0.15, this.width * 0.08, this.height * 0.4);
  }

  private addDeserts(): void {
    const ctx = this.ctx;

    // Sahara
    ctx.fillStyle = '#d4b896';
    ctx.fillRect(this.width * 0.45, this.height * 0.3, this.width * 0.12, this.height * 0.1);

    // Australian Outback
    ctx.fillStyle = '#e8c4a0';
    ctx.fillRect(this.width * 0.75, this.height * 0.65, this.width * 0.15, this.height * 0.1);
  }

  private addForests(): void {
    const ctx = this.ctx;

    // Amazon Rainforest
    ctx.fillStyle = '#2d5a2d';
    ctx.fillRect(this.width * 0.25, this.height * 0.5, this.width * 0.1, this.height * 0.15);

    // Siberian Forest
    ctx.fillStyle = '#4a7c4a';
    ctx.fillRect(this.width * 0.6, this.height * 0.1, this.width * 0.25, this.height * 0.15);
  }

  private addCoastalEffects(): void {
    const ctx = this.ctx;

    // Add coastal glow
    ctx.shadowColor = '#4a90e2';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#4a90e2';
    ctx.lineWidth = 2;

    // Redraw continents with glow
    this.drawContinents();

    ctx.shadowBlur = 0;
  }

  private addNaturalTexture(): void {
    const ctx = this.ctx;

    // Add subtle noise for realistic texture
    const imageData = ctx.getImageData(0, 0, this.width, this.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 10;
      data[i] += noise;     // Red
      data[i + 1] += noise; // Green
      data[i + 2] += noise; // Blue
    }

    ctx.putImageData(imageData, 0, 0);
  }
}

export default HighResolutionGeography;