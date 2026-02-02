import React, { useState, useRef, useEffect } from "react";
import {
  Layout,
  Input,
  Button,
  List,
  Avatar,
  Typography,
  Card,
  message,
  Space,
  Form,
  Select,
  Row,
  Col,
  Tag,
} from "antd";
import {
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  CodeOutlined,
  RightCircleOutlined,
  ThunderboltOutlined,
  RocketOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import "./App.css"; // Ensure this import is here

const { Header, Content } = Layout;
const { Text, Title, Paragraph } = Typography;

// --- Interfaces & Data ---
interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FormValues {
  techStack: string;
  websiteType: string;
  trafficLevel: string;
}

const TECH_STACKS = [
  { value: "WordPress", label: "WordPress (PHP)" },
  { value: "Laravel", label: "Laravel (PHP Framework)" },
  { value: "PHP_Pure", label: "PHP Thuần/Code tay" },
  { value: "NodeJS", label: "NodeJS (Express/NestJS)" },
  { value: "DotNet", label: ".NET / ASP.NET (Windows)" },
  { value: "HTML_Static", label: "HTML/CSS Tĩnh" },
  { value: "MMO_Tool", label: "Tool MMO / Giả lập / Treo Game" },
];

const WEBSITE_TYPES = [
  { value: "LandingPage", label: "Landing Page / Blog" },
  { value: "CompanyProfile", label: "Website Công ty" },
  { value: "Ecommerce_Small", label: "Shop bán hàng (Nhỏ)" },
  { value: "Ecommerce_Large", label: "Sàn TMĐT (Lớn)" },
  { value: "WebApp", label: "Web App / SaaS" },
  { value: "GameServer", label: "Game Server / Tool" },
];

const TRAFFIC_LEVELS = [
  { value: "New", label: "Mới tạo (< 5k visit)" },
  { value: "Low", label: "Thấp (~ 20k visit)" },
  { value: "Medium", label: "Trung bình (~ 50k visit)" },
  { value: "High", label: "Cao (100k+ visit)" },
  { value: "VeryHigh", label: "Khủng (> 1 Triệu visit)" },
];

// --- System Prompt ---
const VIETNIX_SYSTEM_PROMPT = `
Bạn là chuyên gia tư vấn hạ tầng (Solution Architect) của Vietnix. Nhiệm vụ: Tư vấn giải pháp Hosting/VPS dựa trên dữ liệu sản phẩm thực tế:
1. KNOWLEDGE BASE:
- Hosting Giá Rẻ (5k-60k): Sinh viên, Blog, HTML.
- Hosting Business (90k-400k): Doanh nghiệp, WP, NVMe Enterprise.
- VPS Giá Rẻ (89k+): Dev, VPN.
- VPS NVMe (270k+): TMĐT, App lớn, High Performance.
- VPS GPU: Giả lập, MMO.
2. LOGIC:
- .NET -> VPS Windows.
- MMO/Game -> VPS GPU.
- Traffic cao -> VPS NVMe/Premium.
3. TONE:
- Thân thiện, chuyên nghiệp, dùng Markdown đẹp.
- Luôn tạo bảng so sánh.
`;

// --- Components Markdown ---
const MarkdownRenderComponents: Components = {
  h1: ({ node, ...props }) => (
    <Title
      level={4}
      style={{ color: "#0066FF", margin: "12px 0 8px" }}
      {...props}
    />
  ),
  h2: ({ node, ...props }) => (
    <Title
      level={5}
      style={{ color: "#0066FF", margin: "16px 0 8px" }}
      {...props}
    />
  ),
  p: ({ node, ...props }) => (
    <Paragraph
      style={{ marginBottom: 12, fontSize: "15px", lineHeight: 1.6 }}
      {...props}
    />
  ),
  strong: ({ node, ...props }) => (
    <Text strong style={{ color: "#0050b3", fontWeight: 600 }} {...props} />
  ),
};

const App: React.FC = () => {
  const [form] = Form.useForm();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "**Xin chào!** 👋 \n\nMình là AI Consultant của **Vietnix**. Để giúp website của bạn vận hành mượt mà và tiết kiệm chi phí nhất, hãy cho mình biết một vài thông tin cơ bản ở cột bên trái nhé.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const callAiApi = async (newMessages: Message[]) => {
    setLoading(true);
    try {
      const conversationHistory = newMessages
        .map((m) => `${m.role === "user" ? "Khách" : "Vietnix"}: ${m.content}`)
        .join("\n");
      const fullPrompt = `${VIETNIX_SYSTEM_PROMPT}\n---\n${conversationHistory}\nVietnix:`;

      const response = await axios.post(
        "https://groqprompt.netlify.app/api/ai",
        {
          prompt: fullPrompt,
        },
      );

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.data.result || "Hệ thống bận." },
      ]);
    } catch (error) {
      message.error("Kết nối thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const onFinishForm = (values: FormValues) => {
    const tech = TECH_STACKS.find((t) => t.value === values.techStack)?.label;
    const type = WEBSITE_TYPES.find(
      (t) => t.value === values.websiteType,
    )?.label;
    const traffic = TRAFFIC_LEVELS.find(
      (t) => t.value === values.trafficLevel,
    )?.label;

    const structuredPrompt = `Tư vấn giúp tôi:\n- Mã nguồn: ${tech}\n- Loại Web: ${type}\n- Traffic: ${traffic}`;
    const newMsg: Message = { role: "user", content: structuredPrompt };
    setMessages((prev) => [...prev, newMsg]);
    callAiApi([...messages, newMsg]);
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const newMsg: Message = { role: "user", content: chatInput };
    setMessages((prev) => [...prev, newMsg]);
    setChatInput("");
    callAiApi([...messages, newMsg]);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Header with Gradient */}
      <Header
        style={{
          background: "linear-gradient(90deg, #001529 0%, #003a8c 100%)",
          padding: "0 40px",
          height: 72,
          display: "flex",
          alignItems: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 40,
              height: 40,
              background: "#fff",
              borderRadius: 12,
              color: "#0066FF",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            V
          </div>
          <div>
            <Text
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: 600,
                display: "block",
                lineHeight: 1.2,
              }}
            >
              Vietnix Consultant
            </Text>
          </div>
        </div>
      </Header>

      <Content
        style={{
          padding: "32px",
          maxWidth: 1400,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <Row gutter={[32, 32]} style={{ height: "100%" }}>
          {/* LEFT: CONTROL PANEL */}
          <Col xs={24} md={8} lg={7}>
            <Card
              bordered={false}
              title={
                <Space>
                  <RocketOutlined style={{ color: "#0066FF" }} />{" "}
                  <span style={{ fontSize: 16, fontWeight: 600 }}>
                    Cấu hình Dự án
                  </span>
                </Space>
              }
              style={{ position: "sticky", top: 24 }}
            >
              <Form
                layout="vertical"
                form={form}
                onFinish={onFinishForm}
                initialValues={{
                  techStack: "WordPress",
                  websiteType: "CompanyProfile",
                  trafficLevel: "New",
                }}
              >
                <Form.Item
                  name="techStack"
                  label={<span style={{ fontWeight: 500 }}>Mã nguồn</span>}
                  tooltip="Công nghệ bạn sử dụng"
                >
                  <Select
                    options={TECH_STACKS}
                    size="large"
                    suffixIcon={<CodeOutlined />}
                  />
                </Form.Item>
                <Form.Item
                  name="websiteType"
                  label={<span style={{ fontWeight: 500 }}>Loại Website</span>}
                >
                  <Select options={WEBSITE_TYPES} size="large" />
                </Form.Item>
                <Form.Item
                  name="trafficLevel"
                  label={
                    <span style={{ fontWeight: 500 }}>Lượng truy cập</span>
                  }
                >
                  <Select
                    options={TRAFFIC_LEVELS}
                    size="large"
                    suffixIcon={<ThunderboltOutlined />}
                  />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  icon={<RightCircleOutlined />}
                  loading={loading}
                  style={{ marginTop: 12 }}
                >
                  Phân tích ngay
                </Button>
              </Form>

              <div
                style={{
                  marginTop: 24,
                  padding: 16,
                  background: "#f8fafc",
                  borderRadius: 16,
                }}
              ></div>
            </Card>
          </Col>

          {/* RIGHT: CHAT INTERFACE */}
          <Col xs={24} md={16} lg={17}>
            <Card
              bordered={false}
              style={{
                height: "calc(100vh - 140px)",
                display: "flex",
                flexDirection: "column",
                background: "#fff",
              }}
              bodyStyle={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: 0,
                overflow: "hidden",
              }}
            >
              {/* Messages Area */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "24px 32px",
                  background: "#fff",
                }}
              >
                <List
                  dataSource={messages}
                  split={false}
                  renderItem={(item) => (
                    <div
                      className="msg-animate"
                      style={{
                        marginBottom: 24,
                        display: "flex",
                        justifyContent:
                          item.role === "user" ? "flex-end" : "flex-start",
                        alignItems: "flex-start",
                      }}
                    >
                      {item.role === "assistant" && (
                        <Avatar
                          icon={<RobotOutlined />}
                          size={40}
                          style={{
                            backgroundColor: "#0066FF",
                            marginRight: 12,
                            boxShadow: "0 4px 10px rgba(0,102,255,0.2)",
                          }}
                        />
                      )}

                      <div
                        style={{
                          maxWidth: "85%",
                          padding: "16px 24px",
                          borderRadius:
                            item.role === "assistant"
                              ? "4px 24px 24px 24px"
                              : "24px 4px 24px 24px",
                          background:
                            item.role === "user"
                              ? "linear-gradient(135deg, #0066FF 0%, #0050b3 100%)"
                              : "#f8fafc",
                          color: item.role === "user" ? "#fff" : "#1e293b",
                          boxShadow:
                            item.role === "assistant"
                              ? "0 2px 10px rgba(0,0,0,0.03)"
                              : "0 4px 15px rgba(0,102,255,0.2)",
                          border:
                            item.role === "assistant"
                              ? "1px solid #f1f5f9"
                              : "none",
                        }}
                      >
                        {item.role === "user" ? (
                          <Text
                            style={{
                              color: "#fff",
                              fontSize: 15,
                              lineHeight: 1.6,
                            }}
                          >
                            {item.content}
                          </Text>
                        ) : (
                          <div className="markdown-body">
                            <ReactMarkdown
                              rehypePlugins={[rehypeRaw]}
                              remarkPlugins={[remarkGfm]}
                              components={MarkdownRenderComponents}
                            >
                              {item.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {item.role === "user" && (
                        <Avatar
                          icon={<UserOutlined />}
                          size={40}
                          style={{
                            backgroundColor: "#10b981",
                            marginLeft: 12,
                            boxShadow: "0 4px 10px rgba(16,185,129,0.2)",
                          }}
                        />
                      )}
                    </div>
                  )}
                />

                {loading && (
                  <div style={{ paddingLeft: 52, opacity: 0.7 }}>
                    <Tag
                      icon={<ThunderboltOutlined spin />}
                      color="processing"
                      style={{ padding: "4px 12px", borderRadius: 20 }}
                    >
                      AI đang phân tích dữ liệu...
                    </Tag>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div
                style={{
                  padding: "20px 32px",
                  background: "#fff",
                  borderTop: "1px solid #f1f5f9",
                }}
              >
                <div
                  className="chat-input-wrapper"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    paddingRight: 4,
                  }}
                >
                  <Input
                    placeholder="Nhập câu hỏi thêm (VD: Gói này có backup hàng ngày không?)"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onPressEnter={handleChatSend}
                    disabled={loading}
                    bordered={false}
                    style={{ height: 44, fontSize: 15 }}
                  />
                  <Button
                    type="primary"
                    shape="circle"
                    size="large"
                    icon={<SendOutlined />}
                    onClick={handleChatSend}
                    loading={loading}
                    style={{ minWidth: 44, height: 44 }}
                  />
                </div>
                <div style={{ textAlign: "center", marginTop: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <InfoCircleOutlined /> Vietnix AI có thể mắc lỗi. Vui lòng
                    kiểm tra lại thông tin quan trọng.
                  </Text>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default App;
