export function buildConversationTimeline(question) {
  const timeline = [
    {
      id: `initial-${question.id}`,
      author: 'BUYER',
      text: question.text,
      createdAt: question.createdAt,
    },
    ...(question.buyerMessages || []).map((m) => ({
      id: `buyer-${m.id}`,
      author: 'BUYER',
      text: m.text,
      createdAt: m.createdAt,
    })),
    ...(question.answers || []).map((a) => ({
      id: `seller-${a.id}`,
      author: 'SELLER',
      text: a.text,
      createdAt: a.createdAt,
    })),
  ];
  return timeline.sort(
    (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
  );
}

export default function ConversationThread({ question }) {
  const messages = buildConversationTimeline(question);

  return (
    <div className="conversation-thread">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`conversation-message conversation-message--${
            msg.author === 'SELLER' ? 'seller' : 'buyer'
          }`}
        >
          <span className="conversation-role">
            {msg.author === 'SELLER' ? 'Seller' : 'Comprador'}
          </span>
          <p>{msg.text}</p>
          <time>{msg.createdAt ? new Date(msg.createdAt).toLocaleString('pt-BR') : ''}</time>
        </div>
      ))}
    </div>
  );
}
