const photo = (id) => `https://images.unsplash.com/photo-${id}?w=400&q=80`;

// First match wins, so specific words come before broad ones ("pad", "tab").
const RULES = [
  [["buds", "airpods"], "1590658268037-6bf12165a8df"],
  [["headset", "headphone", "wh-"], "1618366712010-f4ae9c647dcb"],
  [["keyboard"], "1587829741301-dc798b83add3"],
  [["mouse", "mx master"], "1615663245857-ac93bb7c39e7"],
  [["camera", "gopro", "facecam"], "1516035069371-29a1b244cc32"],
  [["speaker"], "1608043152269-423dbba4e7e1"],
  [["surface", "tablet", "pad", "tab"], "1629131726692-1accd0c53ce0"],
  [["laptop", "macbook", "thinkpad"], "1496181133206-80ce9b88a853"],
  [["watch", "band", "fitbit"], "1523275335684-37898b6baf30"],
  [["phone", "pixel", "galaxy s"], "1511707171634-5f897ff02aa9"],
  [["deck", "quest", "controller", "xbox", "switch", "ally", "portal", "8bitdo"], "1607604276583-eef5d076aa5f"],
  [["monitor", "display"], "1527443224154-c4a3942d3acf"],
  [["ssd", "drive", "passport"], "1563298723-dcfebaa392e3"],
  [["lock", "doorbell"], "1558002038-1055907df827"],
  [["charger", "power", "nexode"], "1622445262465-2481c4574875"],
  [["vacuum", "roborock"], "1581092160607-ee22621dd758"],
  [["nanoleaf", "light", "shapes"], "1550751827-4bd374c3f58b"],
  [["styler", "airwrap"], "1522337360788-8b13dee7a37e"],
  [["scale"], "1576091160550-2173dba999ef"],
  [["mug"], "1514432324607-a09d9b4aefdd"],
  [["glasses", "frames"], "1572635196237-14b3f281503f"],
  [["printer", "ecotank"], "1612815154858-60aa4c59eaa6"],
];

function pickImage(name) {
  const n = name.toLowerCase();
  const rule = RULES.find(([words]) => words.some((w) => n.includes(w)));
  return photo(rule ? rule[1] : "1526738549149-8e07eca6c147");
}

export default function ProductCards({ product, onAsk }) {
  const details = product.description?.split(",").slice(0, 2).map((d) => d.trim()).join(", ");

  return (
    <article className="product">
      <div className="product-img">
        <img src={pickImage(product.name)} alt={product.name} loading="lazy" />
      </div>
      <div>
        <h4>{product.name}</h4>
        <p>{product.category}</p>
        {details && <p>{details}</p>}
        <div className="product-foot">
          <span>{product.price != null && `₹${product.price.toLocaleString("en-IN")}`}</span>
          <button className="link-btn" onClick={() => onAsk(`Tell me about ${product.name}`)}>Ask about this</button>
        </div>
      </div>
    </article>
  );
}
