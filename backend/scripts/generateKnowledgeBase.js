import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define directories
const workspaceDir = path.resolve(__dirname, '../..');
const kbDir = path.join(workspaceDir, 'knowledge-base');

if (!fs.existsSync(kbDir)) {
  fs.mkdirSync(kbDir, { recursive: true });
}

const pdfPath = path.join(kbDir, 'Weather-Knowledge-Base.pdf');
const docxPath = path.join(kbDir, 'Weather-Knowledge-Base.docx');

// Knowledge Content
const content = [
  {
    title: "WeatherMind AI - Weather Intelligence Knowledge Base",
    subtitle: "Coastal Meteorological Analysis and Weather Guidelines for Mangalore, India",
    type: "header"
  },
  {
    title: "1. Indian Coastal Weather & Mangalore Meteorological Profile",
    text: "Mangalore (Mangaluru) is situated on the southwestern coast of India, nestled between the Arabian Sea and the Western Ghats mountain range. It features a tropical monsoon climate (Köppen: Am). The region is heavily influenced by the seasonal reversals of winds and oceanic heat distributions, making it highly sensitive to microclimatic variations. The proximity to the Western Ghats causes significant orographic lifting of incoming moisture-laden clouds from the Arabian Sea, leading to extremely high rainfall volumes during the monsoon seasons.",
    type: "section"
  },
  {
    title: "2. Mangalore Seasonal Weather Patterns",
    text: "The local weather calendar is divided into four distinct phases:\n" +
          "• South-West Monsoon (June to September): This is the primary wet season. The wind blows consistently from the southwest, carrying massive moisture loads. Over 80% of Mangalore's annual rainfall (exceeding 4,000 mm) occurs during this period. Temperatures remain cool (24°C to 29°C), but humidity is persistently high (>90%).\n" +
          "• Post-Monsoon (October to December): Characterized by the withdrawal of the monsoon and the transition to northeast winds. Evening convective thunderstorms are common. This period is also peak season for low-pressure depressions and cyclonic storms in the Arabian Sea.\n" +
          "• Winter / Cool Dry Season (January to February): The most pleasant period. Clear skies, low humidity (60%-70%), and comfortable winds from the land. Temperatures range between 21°C (night) and 32°C (day).\n" +
          "• Pre-Monsoon / Summer (March to May): Temperatures rise up to 36°C with extreme humidity, pushing the heat index above 45°C. Thunder squalls and sudden rainfall (mango showers) occur in late afternoons due to intense surface heating.",
    type: "section"
  },
  {
    title: "3. Rainfall Patterns & Monsoon Behaviour",
    text: "Orographic rain dominates the monsoon. The moisture-laden clouds hitting the Western Ghats rise rapidly, cool, and precipitate. Monsoon surges can deposit over 200 mm of rain in a single day, causing rapid localized flooding in low-lying coastal plains and landslide risks in hilly regions. Understanding monsoon dynamics involves tracking the Indian Ocean Dipole (IOD) and El Niño-Southern Oscillation (ENSO), which directly govern monsoon strength.",
    type: "section"
  },
  {
    title: "4. Humidity Effects & Pressure Analysis",
    text: "Relative humidity remains above 75% year-round and frequently approaches 95%-100% during the monsoon and pre-monsoon months. High humidity retards human sweat evaporation, exacerbating thermal discomfort. Pressure displays a semi-diurnal tide. A steady drops in barometric pressure (below 1008 hPa) indicates incoming squalls or tropical depressions. Rapid pressure drops (>2 hPa in 3 hours) are warning indicators of severe storm arrivals.",
    type: "section"
  },
  {
    title: "5. Wind Behaviour & Sea Breezes",
    text: "In non-monsoon months, the daily wind cycle is dominated by the diurnal Land and Sea Breeze system. The sea breeze sets in around late morning (11:00 AM) blowing from the west, bringing relief from midday heat. The land breeze develops late at night, blowing from the east. During the SW monsoon, winds are persistent, gusty, and unidirectional (West-South-West) with speed averages of 20-30 km/h, reaching up to 60 km/h in storm cells.",
    type: "section"
  },
  {
    title: "6. Storm Prediction Rules & Cyclone Indicators",
    text: "Key rules for local storm predictions are:\n" +
          "1. Barometric Trend: Pressure dropping below 1005 hPa accompanied by a cloud cover transition from cirrus to cumulonimbus.\n" +
          "2. Rapid Wind Shift: A sudden change in wind direction from West to North-West or North-East, indicating the approach of a cyclonic circulation loop.\n" +
          "3. Sea State: Heavy oceanic swells (wave heights exceeding 3 meters) occurring without local winds, indicating a distant cyclonic system moving closer.\n" +
          "4. Temperature-Humidity Index (THI): A rapid rise in THI followed by a sudden calm in wind speed indicates severe convective thunderstorm activity within 2-4 hours.",
    type: "section"
  },
  {
    title: "7. Cloud Formations & Visual Storm Indicators",
    text: "Weather spotters must identify key cloud types:\n" +
          "• Cumulonimbus (Cb): Towering vertical clouds indicating thunderstorms, lightning, and heavy downpours.\n" +
          "• Shelf Cloud (Arcus): A low, horizontal wedge-shaped cloud associated with the leading edge of a thunderstorm gust front.\n" +
          "• Mammatus: Pouch-like cloud structures hanging under anvil clouds, indicating extreme turbulence and severe storms.",
    type: "section"
  },
  {
    title: "8. Agricultural Weather Guidance",
    text: "Farming in Mangalore revolves around the wet season. Paddy (rice) is the primary crop, requiring careful timing:\n" +
          "• Sowing & Transplantation: Scheduled just before the onset of the SW monsoon in early June.\n" +
          "• Drainage Management: Crucial during peak July-August rains to avoid seedling rot.\n" +
          "• Plantation Crops (Arecanut, Coconut, Rubber): Arecanut trees need spraying with copper oxychloride before the monsoon to prevent 'Koleroga' (rot disease) triggered by persistent humidity.",
    type: "section"
  },
  {
    title: "9. Travel and Outdoor Activity Guidance",
    text: "Outdoor planning should match seasonal risks:\n" +
          "• Beach and Marine Activities: Strictly avoid going into the sea between June and September due to strong rip currents and high wave warning advisories.\n" +
          "• Trekking (Western Ghats): Beautiful during monsoon but highly dangerous due to landslide risks, flash floods in mountain streams, and leeches. November to January is the ideal window.\n" +
          "• City Commutes: Heavy downpours between 4:00 PM and 8:00 PM during post-monsoon transition months (Oct-Nov) frequently cause waterlogging and traffic gridlocks.",
    type: "section"
  },
  {
    title: "10. Weather Safety & Emergency Recommendations",
    text: "Critical protocols during weather emergencies:\n" +
          "• Lightning Alerts: Adhere to the 30-30 rule (if you hear thunder within 30 seconds of seeing lightning, go indoors; remain indoors for 30 minutes after the last thunder claps).\n" +
          "• Urban Flooding: Keep emergency supplies, power banks, and clean drinking water ready. Avoid driving through waterlogged underpasses.\n" +
          "• Cyclonic Winds: Seek shelter in reinforced concrete structures, avoid standing under tall trees, power lines, or metal hoardings.",
    type: "section"
  },
  {
    title: "11. Weather Forecasting Best Practices",
    text: "Modern forecasting blends numerical model data (GFS, ECMWF) with local weather station observations. Real-time INSAT satellite imagery and Doppler Weather Radar (DWR) from Kochi/Goa are critical for short-range nowcasting. Coastal micro-climates require verification of temperature, pressure gradients, sea surface temperature (SST) anomalies, and upper-air soundings to model tropical thunderstorm developments accurately.",
    type: "section"
  }
];

// 1. Generate PDF
function generatePDF() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(pdfPath);
    doc.pipe(stream);

    // Title Block
    doc.font('Helvetica-Bold').fontSize(22).fillColor('#0f172a').text(content[0].title, { align: 'center' });
    doc.font('Helvetica-Oblique').fontSize(12).fillColor('#64748b').text(content[0].subtitle, { align: 'center' });
    doc.moveDown(2);

    // Render Sections
    for (let i = 1; i < content.length; i++) {
      const item = content[i];
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#0284c7').text(item.title);
      doc.moveDown(0.4);
      doc.font('Helvetica').fontSize(10).fillColor('#334155').text(item.text, {
        align: 'justify',
        lineGap: 4
      });
      doc.moveDown(1.5);
    }

    doc.end();
    stream.on('finish', () => {
      console.log(`[PDF Generator] Weather Knowledge Base generated successfully at: ${pdfPath}`);
      resolve();
    });
    stream.on('error', (err) => reject(err));
  });
}

// 2. Generate DOCX
async function generateDOCX() {
  const sections = [];
  
  // Header section
  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: content[0].title,
          bold: true,
          size: 32, // 16pt
          color: "0f172a",
        })
      ]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: content[0].subtitle,
          italics: true,
          size: 24, // 12pt
          color: "64748b"
        })
      ]
    }),
    new Paragraph({ text: "" }) // spacer
  ];

  // Add section contents
  for (let i = 1; i < content.length; i++) {
    const item = content[i];
    
    // Add Heading
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: item.title,
            bold: true,
            size: 26, // 13pt
            color: "0284c7"
          })
        ]
      })
    );

    // Add Body Text
    const bodyLines = item.text.split('\n');
    for (const line of bodyLines) {
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: line,
              size: 22, // 11pt
              color: "334155"
            })
          ]
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: children
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(docxPath, buffer);
  console.log(`[DOCX Generator] Weather Knowledge Base generated successfully at: ${docxPath}`);
}

async function main() {
  try {
    await generatePDF();
    await generateDOCX();
    console.log('[Knowledge Base Builder] Documents successfully generated!');
  } catch (error) {
    console.error('[Knowledge Base Builder Error] Failed to generate docs:', error);
    process.exit(1);
  }
}

main();
