import { getDocument } from 'pdfjs-dist';
import mammoth from 'mammoth';

export const parseResume = async (file) => {
  const fileType = file.type;
  
  if (fileType === 'application/pdf') {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async (event) => {
        try {
          const pdf = await getDocument({ data: event.target.result }).promise;
          let content = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            content += textContent.items.map(item => item.str).join(' ');
          }
          resolve(content);
        } catch (error) {
          reject('Error parsing PDF file.');
        }
      };
      reader.onerror = () => reject('Error reading file.');
      reader.readAsArrayBuffer(file);
    });
  } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async (event) => {
        try {
          const result = await mammoth.extractRawText({ arrayBuffer: event.target.result });
          resolve(result.value);
        } catch (error) {
          reject('Error parsing DOCX file.');
        }
      };
      reader.onerror = () => reject('Error reading file.');
      reader.readAsArrayBuffer(file);
    });
  } else {
    return Promise.reject('Unsupported file type. Please upload a PDF or DOCX.');
  }
};