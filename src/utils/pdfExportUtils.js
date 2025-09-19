import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { getAffectationDisplayName, getActivityColor, getActivityDisplayName } from './affectationDisplayUtils';

/**
 * PDF Export Utilities for Emploi du Temps
 * Creates clear, professional PDF exports of the calendar
 */

// Color scheme for PDF
const PDF_COLORS = {
  primary: '#1976d2',
  secondary: '#388e3c',
  accent: '#f57c00',
  background: '#f8f9fa',
  text: '#212529',
  lightGray: '#e9ecef',
  white: '#ffffff',
  border: '#dee2e6'
};

// Time slots configuration
const TIME_SLOTS = [
  { id: '8h-10h', start: '08:00', end: '10:00', label: '8h-10h' },
  { id: '10h-12h', start: '10:00', end: '12:00', label: '10h-12h' },
  { id: '14h-16h', start: '14:00', end: '16:00', label: '14h-16h' },
  { id: '16h-18h', start: '16:00', end: '18:00', label: '16h-18h' }
];

const WEEK_DAYS = [
  { id: 'monday', label: 'Lundi', short: 'Lun' },
  { id: 'tuesday', label: 'Mardi', short: 'Mar' },
  { id: 'wednesday', label: 'Mercredi', short: 'Mer' },
  { id: 'thursday', label: 'Jeudi', short: 'Jeu' },
  { id: 'friday', label: 'Vendredi', short: 'Ven' }
];

/**
 * 📊 Generate PDF from calendar data
 * @param {Object} options - Export options
 * @param {Array} affectations - Array of affectations
 * @param {Object} classes - Classes data
 * @param {Object} salles - Rooms data
 * @param {string} title - PDF title
 * @param {string} subtitle - PDF subtitle
 */
export const generateCalendarPDF = async (options = {}) => {
  const {
    affectations = [],
    classes = {},
    salles = {},
    title = 'Emploi du Temps',
    subtitle = 'Planning des Activités',
    selectedClass = null,
    dateRange = null,
    includeStats = true,
    includeLegend = true
  } = options;

  // Create new PDF document
  const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  
  // Set up fonts and colors (standard Helvetica to avoid unknown glyphs)
  pdf.setFont('helvetica');
  
  let yPosition = 20;
  
  // 🎨 Header Section
  yPosition = drawHeader(pdf, title, subtitle, pageWidth, yPosition);
  
  // 📊 Statistics Section (if enabled)
  if (includeStats) {
    yPosition = drawStatistics(pdf, affectations, pageWidth, yPosition);
  }
  
  // 📅 Calendar Grid
  yPosition = drawCalendarGrid(pdf, affectations, classes, salles, pageWidth, yPosition);
  
  // 🎯 Legend Section (if enabled)
  if (includeLegend) {
    yPosition = drawLegend(pdf, affectations, pageWidth, yPosition);
  }
  
  // 📝 Footer
  drawFooter(pdf, pageWidth, pageHeight);
  
  return pdf;
};

/**
 * Draw PDF Header
 */
const drawHeader = (pdf, title, subtitle, pageWidth, yPosition) => {
  // Title
  pdf.setFontSize(24);
  pdf.setTextColor(PDF_COLORS.primary);
  pdf.setFont('helvetica', 'bold');
  pdf.text(title, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 15;
  
  // Subtitle
  pdf.setFontSize(14);
  pdf.setTextColor(PDF_COLORS.text);
  pdf.setFont('helvetica', 'normal');
  pdf.text(subtitle, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 10;
  
  // Date and time
  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const timeStr = now.toLocaleTimeString('fr-FR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  pdf.setFontSize(10);
  pdf.setTextColor(PDF_COLORS.accent);
  pdf.text(`Généré le ${dateStr} à ${timeStr}`, pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 20;
  
  return yPosition;
};

/**
 * Draw Statistics Section
 */
const drawStatistics = (pdf, affectations, pageWidth, yPosition) => {
  // Statistics box
  const statsWidth = pageWidth - 40;
  const statsHeight = 30;
  
  // Background
  const backgroundRgb = hexToRgb(PDF_COLORS.background);
  pdf.setFillColor(backgroundRgb.r, backgroundRgb.g, backgroundRgb.b);
  pdf.roundedRect(20, yPosition, statsWidth, statsHeight, 3, 3, 'F');
  
  // Border
  const borderRgb = hexToRgb(PDF_COLORS.border);
  pdf.setDrawColor(borderRgb.r, borderRgb.g, borderRgb.b);
  pdf.roundedRect(20, yPosition, statsWidth, statsHeight, 3, 3, 'S');
  
  // Calculate statistics
  const totalAffectations = affectations.length;
  const uniqueActivities = new Set(affectations.map(a => a.typeAffectation)).size;
  const totalHours = affectations.length * 2; // Assuming 2 hours per slot
  const uniqueRooms = new Set(affectations.filter(a => a.salle?.nom).map(a => a.salle.nom)).size;
  
  // Statistics text
  pdf.setFontSize(12);
  pdf.setTextColor(PDF_COLORS.text);
  pdf.setFont('helvetica', 'bold');
  
  const statsY = yPosition + 8;
  pdf.text('Statistiques', 30, statsY);
  
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(`• ${totalAffectations} activités programmées`, 30, statsY + 7);
  pdf.text(`• ${uniqueActivities} types d'activités différents`, 30, statsY + 11);
  pdf.text(`• ${uniqueRooms} salles utilisées`, 30, statsY + 15);
  pdf.text(`• ${totalHours} heures totales`, 30, statsY + 19);
  
  yPosition += statsHeight + 15;
  
  return yPosition;
};

/**
 * Draw Calendar Grid
 */
const drawCalendarGrid = (pdf, affectations, classes, salles, pageWidth, yPosition) => {
  const gridWidth = pageWidth - 40;
  const gridHeight = 120;
  const cellWidth = gridWidth / 6; // 5 days + 1 time column
  const cellHeight = gridHeight / 5; // 4 time slots + 1 header
  
  // Grid background
  const whiteRgb = hexToRgb(PDF_COLORS.white);
  pdf.setFillColor(whiteRgb.r, whiteRgb.g, whiteRgb.b);
  pdf.rect(20, yPosition, gridWidth, gridHeight, 'F');
  
  // Grid border
  const gridBorderRgb = hexToRgb(PDF_COLORS.border);
  pdf.setDrawColor(gridBorderRgb.r, gridBorderRgb.g, gridBorderRgb.b);
  pdf.setLineWidth(0.5);
  
  // Draw grid lines
  for (let i = 0; i <= 6; i++) {
    const x = 20 + (i * cellWidth);
    pdf.line(x, yPosition, x, yPosition + gridHeight);
  }
  
  for (let i = 0; i <= 5; i++) {
    const y = yPosition + (i * cellHeight);
    pdf.line(20, y, 20 + gridWidth, y);
  }
  
  // Header row
  pdf.setFontSize(10);
  pdf.setTextColor(PDF_COLORS.white);
  pdf.setFont('helvetica', 'bold');
  
  // Time header
  const primaryRgb = hexToRgb(PDF_COLORS.primary);
  pdf.setFillColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
  pdf.rect(20, yPosition, cellWidth, cellHeight, 'F');
  pdf.text('Horaire', 20 + cellWidth/2, yPosition + cellHeight/2 + 2, { align: 'center' });
  
  // Day headers
  WEEK_DAYS.forEach((day, index) => {
    const x = 20 + ((index + 1) * cellWidth);
    const dayColor = getDayColor(index);
    pdf.setFillColor(dayColor[0], dayColor[1], dayColor[2]);
    pdf.rect(x, yPosition, cellWidth, cellHeight, 'F');
    pdf.text(day.short, x + cellWidth/2, yPosition + cellHeight/2 + 2, { align: 'center' });
  });
  
  // Time slots and activities
  TIME_SLOTS.forEach((slot, slotIndex) => {
    const slotY = yPosition + ((slotIndex + 1) * cellHeight);
    
    // Time slot label
    const lightGrayRgb = hexToRgb(PDF_COLORS.lightGray);
    pdf.setFillColor(lightGrayRgb.r, lightGrayRgb.g, lightGrayRgb.b);
    pdf.rect(20, slotY, cellWidth, cellHeight, 'F');
    pdf.setTextColor(PDF_COLORS.text);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(slot.label, 20 + cellWidth/2, slotY + cellHeight/2 + 1, { align: 'center' });
    
    // Activities for each day
    WEEK_DAYS.forEach((day, dayIndex) => {
      const cellX = 20 + ((dayIndex + 1) * cellWidth);
      const cellY = slotY;
      
      // Find affectation for this day and time slot
      const affectation = affectations.find(a => {
        if (!a.horaire) return false;
        
        // Map day names correctly
        const dayMapping = {
          'Lundi': 'LUNDI',
          'Mardi': 'MARDI', 
          'Mercredi': 'MERCREDI',
          'Jeudi': 'JEUDI',
          'Vendredi': 'VENDREDI'
        };
        
        const expectedDay = dayMapping[day.label];
        const actualDay = a.horaire.jourSemaine;
        
        // Map time slots correctly
        const timeMapping = {
          '8h-10h': '08:00:00',
          '10h-12h': '10:00:00', 
          '14h-16h': '14:00:00',
          '16h-18h': '16:00:00'
        };
        
        const expectedTime = timeMapping[slot.label];
        const actualTime = a.horaire.heureDebut;
        
        return expectedDay === actualDay && expectedTime === actualTime;
      });
      
      if (affectation) {
        // Activity cell
        const activityColor = getActivityColor(affectation.typeAffectation);
        const rgbColor = hexToRgb(activityColor);
        pdf.setFillColor(rgbColor.r, rgbColor.g, rgbColor.b);
        pdf.rect(cellX, cellY, cellWidth, cellHeight, 'F');

        // Make room name smaller, normal font, and tightly centered above activity name
        let roomYOffset = 0;
        if (affectation.salle?.nom) {
          pdf.setTextColor(PDF_COLORS.white);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(7);
          pdf.text(`${affectation.salle.nom}`, cellX + cellWidth/2, cellY + cellHeight/2 - 2, { align: 'center' });
          roomYOffset = 3; // shift activity name down a bit if room present
        }

        // Activity text below room name
        pdf.setTextColor(PDF_COLORS.white);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        const displayName = getAffectationDisplayName(affectation);
        // Split long text into multiple lines
        const maxCharsPerLine = 15;
        const lines = splitTextIntoLines(displayName, maxCharsPerLine);
        // Draw activity name (up to 2 lines), shifted down if room name present
        lines.slice(0, 2).forEach((line, lineIndex) => {
          const yOffset = roomYOffset + (lineIndex === 0 ? 0 : 5);
          pdf.text(line, cellX + cellWidth/2, cellY + cellHeight/2 + yOffset, { align: 'center' });
        });
      }
    });
  });
  
  yPosition += gridHeight + 20;
  
  return yPosition;
};

/**
 * Draw Legend Section
 */
const drawLegend = (pdf, affectations, pageWidth, yPosition) => {
  // Get unique activity types
  const activityTypes = [...new Set(affectations.map(a => a.typeAffectation))];
  
  if (activityTypes.length === 0) return yPosition;
  
  // Legend title
  pdf.setFontSize(12);
  pdf.setTextColor(PDF_COLORS.text);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Légende des Activités', 20, yPosition);
  
  yPosition += 10;
  
  // Legend items
  const itemsPerRow = 3;
  const itemWidth = (pageWidth - 60) / itemsPerRow;
  const itemHeight = 15;
  
  activityTypes.forEach((type, index) => {
    const row = Math.floor(index / itemsPerRow);
    const col = index % itemsPerRow;
    
    const x = 20 + (col * itemWidth);
    const y = yPosition + (row * itemHeight);
    
    // Color box
    const color = getActivityColor(type);
    const rgbColor = hexToRgb(color);
    pdf.setFillColor(rgbColor.r, rgbColor.g, rgbColor.b);
    pdf.rect(x, y, 8, 8, 'F');
    
    // Type name
    pdf.setTextColor(PDF_COLORS.text);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    const displayName = getActivityDisplayName(type);
    pdf.text(displayName, x + 12, y + 6);
  });
  
  yPosition += Math.ceil(activityTypes.length / itemsPerRow) * itemHeight + 15;
  
  return yPosition;
};

/**
 * Draw Footer
 */
const drawFooter = (pdf, pageWidth, pageHeight) => {
  const footerY = pageHeight - 15;
  
  pdf.setFontSize(8);
  pdf.setTextColor(PDF_COLORS.accent);
  pdf.setFont('helvetica', 'normal');
  
  // Left: Generated by
  pdf.text('Généré par AffectationSalles', 20, footerY);
  
  // Right: Page number
  pdf.text(`Page 1/1`, pageWidth - 20, footerY, { align: 'right' });
  
  // Center: Branding
  pdf.text('Systeme de Gestion des Salles', pageWidth / 2, footerY, { align: 'center' });
};

/**
 * 🎨 Helper Functions
 */

// Get day color based on index
const getDayColor = (index) => {
  const colors = [
    [25, 118, 210],   // Monday - Blue
    [56, 142, 60],    // Tuesday - Green
    [245, 124, 0],    // Wednesday - Orange
    [123, 31, 162],   // Thursday - Purple
    [211, 47, 47]     // Friday - Red
  ];
  return colors[index] || [128, 128, 128];
};

// Convert hex color to RGB
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 128, g: 128, b: 128 };
};

// Truncate text to fit in cell
const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};

/**
 * 📝 Split text into multiple lines
 */
const splitTextIntoLines = (text, maxCharsPerLine) => {
  if (!text) return [''];
  
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';
  
  words.forEach(word => {
    if ((currentLine + word).length <= maxCharsPerLine) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // Word is too long, truncate it
        lines.push(word.substring(0, maxCharsPerLine - 3) + '...');
      }
    }
  });
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines;
};

/**
 * Export All Classes as Screenshot PDF
 * Creates a PDF with screenshots of each class's calendar
 */
export const exportAllClassesAsScreenshotPDF = async (classes, onClassChange, options = {}) => {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Enhanced title page with better styling
    pdf.setFillColor(25, 118, 210);
    pdf.rect(0, 0, pageWidth, 50, 'F');
    
    pdf.setFontSize(24);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.text('EMPLOI DU TEMPS', pageWidth / 2, 20, { align: 'center' });
    
    pdf.setFontSize(16);
    pdf.text('Toutes les Classes', pageWidth / 2, 30, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text('Généré le ' + new Date().toLocaleDateString('fr-FR'), pageWidth / 2, 40, { align: 'center' });
    
    // Add statistics box
    pdf.setFillColor(240, 248, 255);
    pdf.rect(20, 60, pageWidth - 40, 30, 'F');
    pdf.setDrawColor(25, 118, 210);
    pdf.setLineWidth(2);
    pdf.rect(20, 60, pageWidth - 40, 30);
    
    pdf.setFontSize(14);
    pdf.setTextColor(25, 118, 210);
    pdf.setFont('helvetica', 'bold');
    pdf.text('STATISTIQUES', 30, 75);
    
    pdf.setFontSize(11);
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`• Total des classes: ${classes.length}`, 30, 82);
    pdf.text(`• Période: ${new Date().toLocaleDateString('fr-FR')}`, 30, 87);
    
    // Add new page for each class
    for (let i = 0; i < classes.length; i++) {
      const classe = classes[i];
      
      if (i > 0) {
        pdf.addPage();
      }
      
      // Enhanced class header with colored background
      pdf.setFillColor(25, 118, 210);
      pdf.rect(0, 0, pageWidth, 25, 'F');
      
      pdf.setFontSize(20);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`🏫 ${classe.nom.toUpperCase()}`, pageWidth / 2, 15, { align: 'center' });
      
      // Class details in a styled box
      pdf.setFillColor(248, 249, 250);
      pdf.rect(20, 35, pageWidth - 40, 20, 'F');
      pdf.setDrawColor(220, 220, 220);
      pdf.setLineWidth(1);
      pdf.rect(20, 35, pageWidth - 40, 20);
      
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Niveau: ${classe.niveau || 'N/A'}`, 25, 45);
      pdf.text(`Étudiants: ${classe.nombreEtudiants || 'N/A'}`, 25, 50);
      
      // Change to this class and wait for calendar to load
      if (onClassChange) {
        await onClassChange(classe.id);
        
        // Wait for calendar to load
        await new Promise(resolve => setTimeout(resolve, 1500)); // Increased wait time
        
        // Enhanced screenshot capture
        try {
          const calendarElement = document.getElementById('calendar-grid');
          if (calendarElement) {
            // Temporarily ensure salle names and labels render clearly in capture
            const tmpStyle = document.createElement('style');
            tmpStyle.id = 'pdf-export-style';
            tmpStyle.textContent = `
              /* Make room chips simple, high-contrast text for capture */
              .salle-chip { background: transparent !important; box-shadow: none !important; border: none !important; }
              .salle-chip .MuiChip-label { color: #000 !important; font-size: 12px !important; font-weight: 500 !important; padding: 0 !important; }
              /* Ensure text colors are dark for readability */
              .matiere-name { color: #000 !important; }
            `;
            document.head.appendChild(tmpStyle);

            const canvas = await html2canvas(calendarElement, {
              backgroundColor: '#ffffff',
              scale: 1, // keep close to on-screen size
              useCORS: true,
              allowTaint: true,
              width: calendarElement.scrollWidth,
              height: calendarElement.scrollHeight
            });
            
            const imgData = canvas.toDataURL('image/png', 1.0);
            
            // Calculate dimensions to fit image without upscaling
            const maxWidth = pageWidth - 60;
            const maxHeight = pageHeight - 120;
            const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height, 1);
            const imgWidth = canvas.width * scale;
            const imgHeight = canvas.height * scale;
            
            // Center the image
            const xPos = (pageWidth - imgWidth) / 2;
            const yPos = 70;
            
            // Add a border around the image
            pdf.setDrawColor(25, 118, 210);
            pdf.setLineWidth(1);
            pdf.rect(xPos - 5, yPos - 5, imgWidth + 10, imgHeight + 10);
            
            // Add the screenshot
            pdf.addImage(imgData, 'PNG', xPos, yPos, imgWidth, imgHeight);

            // Cleanup temporary style
            if (tmpStyle && tmpStyle.parentNode) {
              tmpStyle.parentNode.removeChild(tmpStyle);
            }
            
          } else {
            // Enhanced placeholder
            pdf.setFillColor(248, 249, 250);
            pdf.rect(30, 70, pageWidth - 60, 100, 'F');
            pdf.setDrawColor(220, 220, 220);
            pdf.setLineWidth(2);
            pdf.rect(30, 70, pageWidth - 60, 100);
            
            pdf.setFontSize(14);
            pdf.setTextColor(128, 128, 128);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Capture non disponible', pageWidth / 2, 120, { align: 'center' });
          }
        } catch (screenshotError) {
          // Enhanced error placeholder
          pdf.setFillColor(255, 245, 245);
          pdf.rect(30, 70, pageWidth - 60, 100, 'F');
          pdf.setDrawColor(255, 0, 0);
          pdf.setLineWidth(2);
          pdf.rect(30, 70, pageWidth - 60, 100);
          
          pdf.setFontSize(14);
          pdf.setTextColor(255, 0, 0);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Erreur lors de la capture', pageWidth / 2, 120, { align: 'center' });
        }
      } else {
        // Enhanced placeholder for no class change function
        pdf.setFillColor(248, 249, 250);
        pdf.rect(30, 70, pageWidth - 60, 100, 'F');
        pdf.setDrawColor(220, 220, 220);
        pdf.setLineWidth(2);
        pdf.rect(30, 70, pageWidth - 60, 100);
        
        pdf.setFontSize(14);
        pdf.setTextColor(128, 128, 128);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Capture de l\'emploi du temps', pageWidth / 2, 120, { align: 'center' });
      }
      
      // Enhanced footer with page number and class info
      pdf.setFillColor(240, 248, 255);
      pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');
      
      pdf.setFontSize(10);
      pdf.setTextColor(25, 118, 210);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Page ${i + 1} sur ${classes.length}`, 20, pageHeight - 10);
      pdf.text(`${classe.nom}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      pdf.text(new Date().toLocaleDateString('fr-FR'), pageWidth - 20, pageHeight - 10, { align: 'right' });
    }
    
    // Save the PDF with enhanced filename
    const filename = `Emploi_du_Temps_${classes.length}_Classes_${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(filename);
    
    return { success: true, filename };
    
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * 🚀 Export Calendar as PDF
 * Main function to export the calendar
 */
export const exportCalendarAsPDF = async (calendarData, options = {}) => {
  try {
    console.log('🎨 Génération du PDF en cours...');
    
    const pdf = await generateCalendarPDF({
      affectations: calendarData.affectations || [],
      classes: calendarData.classes || {},
      salles: calendarData.salles || {},
      title: options.title || 'Emploi du Temps',
      subtitle: options.subtitle || 'Planning des Activités',
      selectedClass: options.selectedClass,
      dateRange: options.dateRange,
      includeStats: options.includeStats !== false,
      includeLegend: options.includeLegend !== false
    });
    
    // Generate filename
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const filename = `emploi-du-temps-${dateStr}.pdf`;
    
    // Save PDF
    pdf.save(filename);
    
    console.log('✅ PDF généré avec succès:', filename);
    return { success: true, filename };
    
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Export with HTML2Canvas (Alternative method)
 * For more complex layouts that need to be captured as images
 */
export const exportCalendarAsImagePDF = async (elementId, options = {}) => {
  try {
    console.log('Capture de l\'écran en cours...');
    
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Élément non trouvé pour la capture');
    }
    
    // Capture element as canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });
    
    // Create PDF
    const pdf = new jsPDF('l', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Calculate dimensions to fit image
    const imgWidth = pageWidth - 20;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Add image to PDF
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
    
    // Generate filename
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const filename = `emploi-du-temps-image-${dateStr}.pdf`;
    
    // Save PDF
    pdf.save(filename);
    
    console.log('✅ PDF image généré avec succès:', filename);
    return { success: true, filename };
    
  } catch (error) {
    console.error('Erreur lors de la génération du PDF image:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Export simple, clean timetables per class (one page per class)
 * No special characters or emojis. Clear French labels. Tables: Jours x Heures.
 * Cells: Matière + Salle. Centered layout, medium size.
 * @param {Array} classesList - Array of classes (objects with id, nom, niveau)
 * @param {Function} fetchAffectationsForClass - async (classeId) => affectations[]
 */
export const exportSimpleTimetables = async (classesList = [], fetchAffectationsForClass) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;

  const drawHeaderSimple = (classeName) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.setTextColor(0, 0, 0);
    pdf.text('Emploi du Temps', pageWidth / 2, margin + 2, { align: 'center' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.text(`Généré le ${dateStr}`, pageWidth / 2, margin + 10, { align: 'center' });
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(classeName, pageWidth / 2, margin + 18, { align: 'center' });
  };

  const dayLabels = WEEK_DAYS.map(d => d.label);
  const slotLabels = TIME_SLOTS.map(s => s.label);

  const findCellAffectation = (affectations, dayLabel, slotLabel) => {
    const dayMap = { 'Lundi':'LUNDI','Mardi':'MARDI','Mercredi':'MERCREDI','Jeudi':'JEUDI','Vendredi':'VENDREDI' };
    const timeMap = { '8h-10h':'08:00:00','10h-12h':'10:00:00','14h-16h':'14:00:00','16h-18h':'16:00:00' };
    const expectedDay = dayMap[dayLabel];
    const expectedTime = timeMap[slotLabel];
    return affectations.find(a => a.horaire && a.horaire.jourSemaine === expectedDay && a.horaire.heureDebut === expectedTime);
  };

  for (let i = 0; i < classesList.length; i++) {
    const classe = classesList[i];
    if (i > 0) pdf.addPage();

    drawHeaderSimple(`${classe.nom}${classe.niveau ? ` — ${classe.niveau}` : ''}`);

    // Table area
    const tableTop = margin + 26;
    const tableLeft = margin;
    const tableWidth = pageWidth - margin * 2;
    const tableHeight = pageHeight - tableTop - margin - 8; // footer space
    const cols = 1 + dayLabels.length; // Heure + 5 days
    const rows = 1 + slotLabels.length; // Header + 4 slots
    const cellW = tableWidth / cols;
    const cellH = Math.min(18, tableHeight / rows);

    // Border
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.3);

    // Header row
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    // Top-left header cell "Heure"
    pdf.rect(tableLeft, tableTop, cellW, cellH);
    pdf.text('Heure', tableLeft + cellW / 2, tableTop + cellH / 2 + 3, { align: 'center' });
    // Day headers
    dayLabels.forEach((day, idx) => {
      const x = tableLeft + (idx + 1) * cellW;
      pdf.rect(x, tableTop, cellW, cellH);
      pdf.text(day, x + cellW / 2, tableTop + cellH / 2 + 3, { align: 'center' });
    });

    // Fetch affectations for this class
    let affectations = [];
    if (typeof fetchAffectationsForClass === 'function') {
      try {
        const all = await fetchAffectationsForClass(classe.id);
        // show all statuses, but prefer APPROVED first if multiple match
        affectations = Array.isArray(all) ? all : [];
      } catch (_) {
        affectations = [];
      }
    }

    // Rows: time slots
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    slotLabels.forEach((slot, rIdx) => {
      const y = tableTop + (rIdx + 1) * cellH;
      // Time label cell
      pdf.rect(tableLeft, y, cellW, cellH);
      pdf.text(slot, tableLeft + cellW / 2, y + cellH / 2 + 3, { align: 'center' });

      // Day cells
      dayLabels.forEach((day, cIdx) => {
        const x = tableLeft + (cIdx + 1) * cellW;
        pdf.rect(x, y, cellW, cellH);
        const a = findCellAffectation(affectations, day, slot);
        const matiereName = a ? (a.matiere?.nom || a.nomMatiere || 'Matière') : '';
        const salleName = a && a.salle ? a.salle.nom : '';
        const text = a ? `${matiereName}${salleName ? ` — Salle ${salleName}` : ''}` : '';
        if (text) {
          const lines = splitTextIntoLines(text, 28);
          const startY = y + cellH / 2 - (lines.length - 1) * 3;
          lines.forEach((line, li) => {
            pdf.text(line, x + 2, startY + li * 6);
          });
        }
      });
    });

    // Footer page number centered
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`${i + 1} / ${classesList.length}`, pageWidth / 2, pageHeight - 6, { align: 'center' });
  }

  const filename = `Emploi_du_temps_simple_${new Date().toISOString().slice(0,10)}.pdf`;
  pdf.save(filename);
  return { success: true, filename };
};
