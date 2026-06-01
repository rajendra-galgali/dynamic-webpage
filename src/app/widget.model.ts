export interface Widget {
    type: string;
    label: string;
    icon: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    content?: string;
    fontSize?: number;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    textColor?: string;
    isBold?: boolean;
    isItalic?: boolean;
    isUnderline?: boolean;
    isStrikethrough?: boolean;
}