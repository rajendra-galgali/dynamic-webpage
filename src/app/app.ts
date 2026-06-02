import { Component, signal, HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Widget } from './widget.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, FormsModule, DragDropModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  protected readonly title = signal('dynamic-webpage');

  sidebarWidgets: Widget[] = [
    { type: 'header', label: 'Header', icon: '📛', content: 'New Header', width: 250, height: 50, fontSize: 24, textAlign: 'left', textColor: '#1a202c' },
    { type: 'paragraph', label: 'Paragraph', icon: '📝', content: 'Click to edit text...', width: 300, height: 80, fontSize: 16, textAlign: 'left', textColor: '#4a5568' },
    { type: 'textbox', label: 'Textbox', icon: '⌨️', content: 'Enter text...', width: 180, height: 40, fontSize: 14, textAlign: 'left', textColor: '#4a5568' },
    { type: 'checkbox', label: 'Checkbox', icon: '☑️', content: 'Checkbox Label', width: 160, height: 35, fontSize: 14, textAlign: 'left', textColor: '#4a5568' },
    { type: 'radio', label: 'Radio Button', icon: '🔘', content: 'Radio Option', width: 160, height: 35, fontSize: 14, textAlign: 'left', textColor: '#4a5568' },
    { type: 'button', label: 'Button', icon: '🔘', content: 'Click Me', width: 120, height: 45, fontSize: 14, textAlign: 'center', textColor: '#ffffff' },
    { type: 'image', label: 'Image', icon: '🖼️', content: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809', width: 200, height: 150 },
    { type: 'video', label: 'Video', icon: '🎥', content: 'https://www.w3schools.com/html/mov_bbb.mp4', width: 250, height: 180 },
    { type: 'table', label: 'Table', icon: '📊', width: 300, height: 120 },
    { type: 'line', label: 'Horizontal Line', icon: '➖', width: 200, height: 10 }
  ];

  canvasWidgets: Widget[] = [];
  selectedWidget: Widget | null = null;

  private isResizing = false;
  private startWidth = 0;
  private startHeight = 0;
  private startMouseX = 0;
  private startMouseY = 0;

  onDrop(event: CdkDragDrop<Widget[]>) {
    if (this.isResizing) return;

    const canvasElement = event.container.element.nativeElement;
    const canvasRect = canvasElement.getBoundingClientRect();

    if (event.previousContainer === event.container) {
      // 1. Dragging an existing widget around inside workspace canvas
      const index = event.previousIndex;
      const widget = this.canvasWidgets[index];
      if (widget) {
        let newX = (widget.x || 0) + event.distance.x;
        let newY = (widget.y || 0) + event.distance.y;

        const maxW = canvasRect.width - (widget.width || 150);
        const maxH = canvasRect.height - (widget.height || 50);

        widget.x = Math.max(0, Math.min(newX, maxW));
        widget.y = Math.max(0, Math.min(newY, maxH));

        event.item.reset();
      }
    } else {
      // 2. Dragging a brand-new widget over from the left tray sidebar
      // FIXED: Read directly from event.item.data instead of checking the tracking array index!
      const targetData = event.item.data;
      if (!targetData) return;

      const newItem = JSON.parse(JSON.stringify(targetData));

      let droppedX = event.dropPoint.x - canvasRect.left - (newItem.width ? newItem.width / 2 : 50);
      let droppedY = event.dropPoint.y - canvasRect.top - (newItem.height ? newItem.height / 2 : 20);

      const maxCanvasWidth = canvasRect.width - (newItem.width || 150);
      const maxCanvasHeight = canvasRect.height - (newItem.height || 50);

      newItem.x = Math.max(0, Math.min(droppedX, maxCanvasWidth));
      newItem.y = Math.max(0, Math.min(droppedY, maxCanvasHeight));

      this.canvasWidgets.push(newItem);
      this.selectedWidget = newItem;
    }
  }

  selectWidget(widget: Widget, event: MouseEvent) {
    event.stopPropagation();
    this.selectedWidget = widget;
  }

  clearSelection() {
    this.selectedWidget = null;
  }

  startResize(widget: Widget, event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isResizing = true;
    this.selectedWidget = widget;
    this.startWidth = widget.width ?? 150;
    this.startHeight = widget.height ?? 50;
    this.startMouseX = event.clientX;
    this.startMouseY = event.clientY;
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isResizing || !this.selectedWidget) return;
    const deltaX = event.clientX - this.startMouseX;
    const deltaY = event.clientY - this.startMouseY;
    this.selectedWidget.width = Math.max(40, this.startWidth + deltaX);
    this.selectedWidget.height = Math.max(15, this.startHeight + deltaY);
  }

  @HostListener('window:mouseup')
  onMouseUp() {
    this.isResizing = false;
  }

  deleteWidget(index: number, event: MouseEvent) {
    event.stopPropagation();
    this.canvasWidgets.splice(index, 1);
    this.selectedWidget = null;
  }

  updateWidgetText(widget: Widget, event: Event) {
    const target = event.target as HTMLElement;
    widget.content = target.innerText;
  }

  toggleFormat(type: 'bold' | 'italic' | 'underline' | 'strike') {
    if (!this.selectedWidget) return;
    if (type === 'bold') this.selectedWidget.isBold = !this.selectedWidget.isBold;
    if (type === 'italic') this.selectedWidget.isItalic = !this.selectedWidget.isItalic;
    if (type === 'underline') this.selectedWidget.isUnderline = !this.selectedWidget.isUnderline;
    if (type === 'strike') this.selectedWidget.isStrikethrough = !this.selectedWidget.isStrikethrough;
  }

  getWidgetStyleMap(widget: Widget): { [key: string]: string } {
    const styleMap: { [key: string]: string } = {
      'width': '100%',
      'height': '100%',
      'margin': '0',
      'box-sizing': 'border-box',
      'outline': 'none',
      'border': 'none',
      'background': 'transparent'
    };

    if (widget.fontSize) styleMap['font-size'] = `${widget.fontSize}px`;
    if (widget.textAlign) styleMap['text-align'] = widget.textAlign;
    if (widget.textColor) styleMap['color'] = widget.textColor;
    if (widget.isBold) styleMap['font-weight'] = 'bold';
    if (widget.isItalic) styleMap['font-style'] = 'italic';

    let textDecorations = [];
    if (widget.isUnderline) textDecorations.push('underline');
    if (widget.isStrikethrough) textDecorations.push('line-through');
    if (textDecorations.length > 0) styleMap['text-decoration'] = textDecorations.join(' ');

    return styleMap;
  }

  getWidgetInlineStyles(widget: Widget): string {
    let styles = `width: 100%; height: 100%; margin: 0; box-sizing: border-box; outline: none; border: none; background: transparent;`;

    if (widget.fontSize) styles += ` font-size: ${widget.fontSize}px;`;
    if (widget.textAlign) styles += ` text-align: ${widget.textAlign};`;
    if (widget.textColor) styles += ` color: ${widget.textColor};`;
    if (widget.isBold) styles += ` font-weight: bold;`;
    if (widget.isItalic) styles += ` font-style: italic;`;

    let textDecorations = [];
    if (widget.isUnderline) textDecorations.push('underline');
    if (widget.isStrikethrough) textDecorations.push('line-through');
    if (textDecorations.length > 0) styles += ` text-decoration: ${textDecorations.join(' ')};`;

    return styles;
  }

  exportToHTML() {
    let elementsHTML = '';
    const BASE_CANVAS_WIDTH = 1200;

    this.canvasWidgets.forEach((widget, index) => {
      const posX = widget.x || 0;
      const posY = widget.y || 0;

      const leftPercent = (posX / BASE_CANVAS_WIDTH) * 100;
      const widthPercent = ((widget.width || 150) / BASE_CANVAS_WIDTH) * 100;

      const topPx = posY;
      const heightPx = widget.height || 50;
      const fluidFontSize = widget.fontSize ? `${(widget.fontSize / BASE_CANVAS_WIDTH) * 100}vw` : '1rem';

      const containerStyles = `position: absolute; left: ${leftPercent.toFixed(3)}%; top: ${topPx}px; width: ${widthPercent.toFixed(3)}%; height: ${heightPx}px; margin: 0; box-sizing: border-box;`;

      let textStyles = `width: 100%; height: 100%; margin: 0; box-sizing: border-box; outline: none; border: none; background: transparent;`;
      if (widget.fontSize) textStyles += ` font-size: calc(${fluidFontSize} + 4px);`;
      if (widget.textAlign) textStyles += ` text-align: ${widget.textAlign};`;
      if (widget.textColor) textStyles += ` color: ${widget.textColor};`;
      if (widget.isBold) textStyles += ` font-weight: bold;`;
      if (widget.isItalic) textStyles += ` font-style: italic;`;

      let textDecorations = [];
      if (widget.isUnderline) textDecorations.push('underline');
      if (widget.isStrikethrough) textDecorations.push('line-through');
      if (textDecorations.length > 0) textStyles += ` text-decoration: ${textDecorations.join(' ')};`;

      const fieldUniqueId = `form_field_${index}`;

      switch (widget.type) {
        case 'header':
          elementsHTML += `      <div style="${containerStyles}"><h2 style="${textStyles} font-family: sans-serif; overflow: hidden; margin:0;">${widget.content}</h2></div>\n`;
          break;
        case 'paragraph':
          elementsHTML += `      <div style="${containerStyles}"><p style="${textStyles} font-family: sans-serif; overflow: auto; margin:0;">${widget.content}</p></div>\n`;
          break;
        case 'textbox':
          elementsHTML += `      <div style="${containerStyles}"><input type="text" id="${fieldUniqueId}" name="${fieldUniqueId}" autocomplete="on" placeholder="${widget.content}" style="${textStyles} padding: 6px 10px; border: 1px solid #cbd5e0; border-radius: 6px;"></div>\n`;
          break;
        case 'checkbox':
          elementsHTML += `      <div style="${containerStyles}"><label for="${fieldUniqueId}" style="${textStyles} display: flex; align-items: center; gap: 6px; font-family: sans-serif;"><input type="checkbox" id="${fieldUniqueId}" name="${fieldUniqueId}"> ${widget.content}</label></div>\n`;
          break;
        case 'radio':
          elementsHTML += `      <div style="${containerStyles}"><label for="${fieldUniqueId}" style="${textStyles} display: flex; align-items: center; gap: 6px; font-family: sans-serif;"><input type="radio" id="${fieldUniqueId}" name="radio_group_${index}"> ${widget.content}</label></div>\n`;
          break;
        case 'button':
          elementsHTML += `      <div style="${containerStyles}"><button style="${textStyles} background-color: #3182ce; border-radius: 6px; font-weight: 500; cursor: pointer; color: ${widget.textColor || '#ffffff'};">${widget.content}</button></div>\n`;
          break;
        case 'image':
          elementsHTML += `      <div style="${containerStyles}"><img src="${widget.content}" style="width:100%; height:100%; object-fit:fill; display:block;"></div>\n`;
          break;
        case 'video':
          elementsHTML += `      <div style="${containerStyles}"><video controls style="width:100%; height:100%; display:block;"><source src="${widget.content}" type="video/mp4"></video></div>\n`;
          break;
        case 'line':
          elementsHTML += `      <div style="${containerStyles}"><hr style="width:100%; border: 0; border-top: 2px solid #e2e8f0; margin:0;"></div>\n`;
          break;
        case 'table':
          elementsHTML += `      <div style="${containerStyles}">
        <table style="width:100%; height:100%; border-collapse: collapse; background-color: #ffffff; border: 1px solid #e2e8f0; font-family: sans-serif; overflow: hidden;">
          <tr style="background-color: #f7fafc;"><th style="border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; color: #4a5568; font-weight: 600;">Header 1</th><th style="border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; color: #4a5568; font-weight: 600;">Header 2</th></tr>
          <tr><td style="border: 1px solid #e2e8f0; padding: 8px 12px; color: #4a5568;">Cell A</td><td style="border: 1px solid #e2e8f0; padding: 8px 12px; color: #4a5568;">Cell B</td></tr>
        </table>
      </div>\n`;
          break;
      }
    });

    const fullHTMLFileContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Responsive Exported Webpage</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      min-height: 100vh;
      background-color: #ffffff;
      overflow-x: hidden;
    }
    .responsive-page-container {
      position: relative;
      width: 100%;
      min-height: 100vh;
      box-sizing: border-box;
    }
    input::placeholder {
      color: inherit !important;
      opacity: 0.85 !important;
    }
  </style>
</head>
<body>
  <div class="responsive-page-container">
${elementsHTML}  </div>
</body>
</html>`;

    const blob = new Blob([fullHTMLFileContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = 'responsive-page.html';
    downloadAnchor.click();
    window.URL.revokeObjectURL(url);
  }
}