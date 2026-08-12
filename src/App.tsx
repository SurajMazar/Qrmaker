import { useRef, useState } from 'react';
import {
  App as AntApp,
  Button,
  Card,
  ColorPicker,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  InputNumber,
  QRCode,
  Radio,
  Row,
  Segmented,
  Slider,
  Space,
  Typography,
  Upload,
} from 'antd';
import type { UploadProps } from 'antd';
import { DownloadOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';

type QRType = 'canvas' | 'svg';
type ErrorLevel = 'L' | 'M' | 'Q' | 'H';

const MAX_ICON_BYTES = 2 * 1024 * 1024;

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function safeFileName(value: string) {
  const base = value.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-');
  return (base.replace(/^-+|-+$/g, '') || 'qrcode').slice(0, 40);
}

export default function App() {
  const { message } = AntApp.useApp();
  const containerRef = useRef<HTMLDivElement>(null);

  const [value, setValue] = useState('https://ant.design/');
  const [icon, setIcon] = useState<string>();
  const [iconSize, setIconSize] = useState(40);
  const [size, setSize] = useState(220);
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>('H');
  const [type, setType] = useState<QRType>('canvas');
  const [color, setColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [bordered, setBordered] = useState(true);

  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (!file.type.startsWith('image/')) {
      message.error('Please upload an image file.');
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_ICON_BYTES) {
      message.error('Image must be smaller than 2 MB.');
      return Upload.LIST_IGNORE;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setIcon(reader.result as string);
      message.success('Logo added to the QR code.');
    };
    reader.onerror = () => message.error('Could not read that image.');
    reader.readAsDataURL(file);
    return false; // never actually upload — everything stays in the browser
  };

  const downloadPNG = () => {
    const canvas = containerRef.current?.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) {
      message.error('Switch the render mode to Canvas to download a PNG.');
      return;
    }
    // Paint onto an opaque canvas so the PNG keeps the chosen background.
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    triggerDownload(out.toDataURL('image/png'), `${safeFileName(value)}.png`);
  };

  const downloadSVG = () => {
    const svg = containerRef.current?.querySelector<SVGSVGElement>('svg');
    if (!svg) {
      message.error('Switch the render mode to SVG to download an SVG.');
      return;
    }
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(size));
    clone.setAttribute('height', String(size));
    const source = new XMLSerializer().serializeToString(clone);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    triggerDownload(url, `${safeFileName(value)}.svg`);
    URL.revokeObjectURL(url);
  };

  const download = () => (type === 'canvas' ? downloadPNG() : downloadSVG());

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
      <Typography.Title level={2} style={{ marginBottom: 4 }}>
        QR Maker
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Generate a QR code, drop your own logo in the middle, and download it. Nothing leaves your
        browser.
      </Typography.Paragraph>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={14}>
          <Card title="Settings">
            <Form layout="vertical">
              <Form.Item label="Content (URL or text)" required>
                <Input.TextArea
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="https://example.com"
                  autoSize={{ minRows: 2, maxRows: 4 }}
                  allowClear
                />
              </Form.Item>

              <Form.Item label="Center logo">
                <Space wrap>
                  <Upload beforeUpload={beforeUpload} showUploadList={false} accept="image/*">
                    <Button icon={<UploadOutlined />}>
                      {icon ? 'Replace image' : 'Upload image'}
                    </Button>
                  </Upload>
                  {icon && (
                    <>
                      <img
                        src={icon}
                        alt="Selected logo"
                        style={{
                          width: 32,
                          height: 32,
                          objectFit: 'contain',
                          border: '1px solid #f0f0f0',
                          borderRadius: 4,
                          padding: 2,
                        }}
                      />
                      <Button
                        icon={<DeleteOutlined />}
                        danger
                        type="text"
                        onClick={() => setIcon(undefined)}
                      >
                        Remove
                      </Button>
                    </>
                  )}
                </Space>
                <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                  PNG, JPG or SVG up to 2 MB. Keep error correction at H so the logo does not break
                  scanning.
                </Typography.Paragraph>
              </Form.Item>

              {icon && (
                <Form.Item label={`Logo size (${iconSize}px)`}>
                  <Slider min={20} max={Math.round(size / 3)} value={iconSize} onChange={setIconSize} />
                </Form.Item>
              )}

              <Divider />

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Error correction">
                    <Radio.Group
                      value={errorLevel}
                      onChange={(e) => setErrorLevel(e.target.value)}
                      optionType="button"
                      buttonStyle="solid"
                      options={[
                        { label: 'L', value: 'L' },
                        { label: 'M', value: 'M' },
                        { label: 'Q', value: 'Q' },
                        { label: 'H', value: 'H' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Render as">
                    <Segmented
                      value={type}
                      onChange={(v) => setType(v as QRType)}
                      options={[
                        { label: 'Canvas (PNG)', value: 'canvas' },
                        { label: 'SVG', value: 'svg' },
                      ]}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={8}>
                  <Form.Item label="Size (px)">
                    <InputNumber
                      min={100}
                      max={600}
                      step={10}
                      value={size}
                      onChange={(v) => {
                        const next = v ?? 220;
                        setSize(next);
                        setIconSize((s) => Math.min(s, Math.round(next / 3)));
                      }}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item label="Foreground">
                    <ColorPicker
                      value={color}
                      disabledAlpha
                      showText
                      onChange={(c) => setColor(c.toHexString())}
                    />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={8}>
                  <Form.Item label="Background">
                    <ColorPicker
                      value={bgColor}
                      disabledAlpha
                      showText
                      onChange={(c) => setBgColor(c.toHexString())}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="Border">
                <Segmented
                  value={bordered ? 'on' : 'off'}
                  onChange={(v) => setBordered(v === 'on')}
                  options={[
                    { label: 'Show', value: 'on' },
                    { label: 'Hide', value: 'off' },
                  ]}
                />
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} md={10}>
          <Card title="Preview">
            <Flex vertical align="center" gap={16}>
              <div ref={containerRef}>
                <QRCode
                  key={type}
                  type={type}
                  value={value || '-'}
                  size={size}
                  errorLevel={errorLevel}
                  icon={icon}
                  iconSize={iconSize}
                  color={color}
                  bgColor={bgColor}
                  bordered={bordered}
                  status={value ? 'active' : 'loading'}
                />
              </div>

              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={download}
                disabled={!value}
                block
              >
                Download {type === 'canvas' ? 'PNG' : 'SVG'}
              </Button>

              {!value && (
                <Typography.Text type="secondary">Enter some content to generate a code.</Typography.Text>
              )}
            </Flex>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
