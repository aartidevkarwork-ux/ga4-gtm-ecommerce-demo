/* Demo store application and GA4 ecommerce data layer.
   Replace GTM-XXXXXXX in each HTML file when you create your GTM container. */

window.dataLayer = window.dataLayer || [];

const PRODUCTS = [
  {id:"SKU001",name:"Running Shoes",price:2000,category:"Footwear",emoji:"👟",description:"Comfortable everyday running shoes with a lightweight feel."},
  {id:"SKU002",name:"Smart Watch",price:3500,category:"Electronics",emoji:"⌚",description:"A smart watch for everyday activity and notifications."},
  {id:"SKU003",name:"Travel Backpack",price:1800,category:"Accessories",emoji:"🎒",description:"A practical backpack for commuting and weekend travel."},
  {id:"SKU004",name:"Wireless Headphones",price:2400,category:"Electronics",emoji:"🎧",description:"Wireless headphones for music, calls and focused work."},
  {id:"SKU005",name:"Coffee Maker",price:4200,category:"Home",emoji:"☕",description:"A compact coffee maker for your home or office."},
  {id:"SKU006",name:"Yoga Mat",price:900,category:"Fitness",emoji:"🧘",description:"A cushioned mat for stretching, yoga and workouts."}
];

const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const itemForGA = (p, quantity=1, index) => ({
  item_id:p.id,item_name:p.name, price:p.price, quantity,
  item_category:p.category, ...(index===undefined?{}:{index})
});
function pushEcommerceEvent(eventName, ecommerce){
  window.dataLayer.push({ecommerce:null});
  window.dataLayer.push({event:eventName,ecommerce});
}
function getCart(){try{return JSON.parse(localStorage.getItem("demoCart")||"[]")}catch{return []}}
function saveCart(cart){localStorage.setItem("demoCart",JSON.stringify(cart));updateCartCount()}
function cartDetails(){
  return getCart().map(row=>{const p=PRODUCTS.find(x=>x.id===row.id);return p?{...p,quantity:row.quantity}:null}).filter(Boolean);
}
function cartValue(){return cartDetails().reduce((sum,p)=>sum+p.price*p.quantity,0)}
function updateCartCount(){
  const count=getCart().reduce((sum,row)=>sum+row.quantity,0);
  document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);
}
function addToCart(id,quantity=1){
  const p=PRODUCTS.find(x=>x.id===id);if(!p)return;
  const cart=getCart(),existing=cart.find(x=>x.id===id);
  if(existing)existing.quantity+=quantity;else cart.push({id,quantity});
  saveCart(cart);
  pushEcommerceEvent("add_to_cart",{currency:"INR",value:p.price*quantity,items:[itemForGA(p,quantity)]});
  alert(`${p.name} added to your cart.`);
}
function removeFromCart(id){
  const p=PRODUCTS.find(x=>x.id===id),row=cartDetails().find(x=>x.id===id);
  if(!p||!row)return;
  pushEcommerceEvent("remove_from_cart",{currency:"INR",value:p.price*row.quantity,items:[itemForGA(p,row.quantity)]});
  saveCart(getCart().filter(x=>x.id!==id));
  renderCart();
}
function renderProductCards(targetId="product-grid"){
  const target=document.getElementById(targetId);if(!target)return;
  target.innerHTML=PRODUCTS.map((p,index)=>`
    <article class="product-card">
      <a href="product.html?id=${encodeURIComponent(p.id)}" class="product-art" aria-label="View ${p.name}">${p.emoji}</a>
      <div class="product-info">
        <span class="tag">${p.category}</span>
        <h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3>
        <div class="price">${money(p.price)}</div>
        <button class="btn" type="button" data-add="${p.id}">Add to cart</button>
      </div>
    </article>`).join("");
  target.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>addToCart(btn.dataset.add)));
}
function trackViewItemList(){
  pushEcommerceEvent("view_item_list",{item_list_id:"all_products",item_list_name:"All Products",items:PRODUCTS.map((p,i)=>itemForGA(p,1,i))});
}
function renderProductDetail(){
  const root=document.getElementById("product-detail");if(!root)return;
  const id=new URLSearchParams(location.search).get("id")||PRODUCTS[0].id;
  const p=PRODUCTS.find(x=>x.id===id);
  if(!p){root.innerHTML='<div class="empty"><h2>Product not found</h2><a class="btn" href="products.html">Browse products</a></div>';return}
  root.innerHTML=`
    <div class="two-col">
      <div class="product-detail-art">${p.emoji}</div>
      <div>
        <span class="tag">${p.category}</span><h1>${p.name}</h1>
        <p class="price">${money(p.price)}</p><p class="muted">${p.description}</p>
        <label for="quantity">Quantity</label><br><input class="qty" id="quantity" type="number" min="1" max="10" value="1">
        <p><button class="btn" id="detail-add" type="button">Add to cart</button></p>
        <a class="muted" href="products.html">← Back to products</a>
      </div>
    </div>`;
  pushEcommerceEvent("view_item",{currency:"INR",value:p.price,items:[itemForGA(p)]});
  document.getElementById("detail-add").addEventListener("click",()=>{
    const qty=Math.max(1,Math.min(10,Number(document.getElementById("quantity").value)||1));addToCart(p.id,qty);
  });
}
function renderCart(){
  const root=document.getElementById("cart-content");if(!root)return;
  const rows=cartDetails();
  if(!rows.length){root.innerHTML='<div class="empty"><h2>Your cart is empty</h2><p class="muted">Add a product to get started.</p><a class="btn" href="products.html">Browse products</a></div>';return}
  root.innerHTML=`
    <div class="two-col">
      <section class="panel"><h2>Your items</h2>${rows.map(p=>`
        <div class="cart-row"><div><h3>${p.emoji} ${p.name}</h3><span class="muted">${money(p.price)} each · Qty ${p.quantity}</span></div>
        <strong>${money(p.price*p.quantity)}</strong>
        <button class="btn danger" type="button" data-remove="${p.id}">Remove</button></div>`).join("")}
      </section>
      <aside class="summary"><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><strong>${money(cartValue())}</strong></div>
        <div class="summary-line"><span>Shipping</span><span>Free</span></div>
        <div class="summary-line summary-total"><span>Total</span><strong>${money(cartValue())}</strong></div>
        <p><a class="btn" href="checkout.html">Proceed to checkout</a></p>
      </aside>
    </div>`;
  root.querySelectorAll("[data-remove]").forEach(btn=>btn.addEventListener("click",()=>removeFromCart(btn.dataset.remove)));
  pushEcommerceEvent("view_cart",{currency:"INR",value:cartValue(),items:rows.map(p=>itemForGA(p,p.quantity))});
}
function renderCheckout(){
  const root=document.getElementById("checkout-content");if(!root)return;
  const rows=cartDetails();
  if(!rows.length){root.innerHTML='<div class="empty"><h2>Your cart is empty</h2><a class="btn" href="products.html">Browse products</a></div>';return}
  root.innerHTML=`
    <div class="two-col">
      <form class="panel" id="checkout-form">
        <h2>Delivery details</h2><p class="notice">Practice checkout only. Do not enter real personal or payment information.</p>
        <div class="form-grid">
          <div class="field"><label for="first">First name</label><input id="first" required autocomplete="off"></div>
          <div class="field"><label for="last">Last name</label><input id="last" required autocomplete="off"></div>
          <div class="field full"><label for="email">Email (use a dummy address)</label><input id="email" type="email" required autocomplete="off"></div>
          <div class="field full"><label for="address">Demo address</label><input id="address" required autocomplete="off"></div>
          <div class="field"><label for="city">City</label><input id="city" required autocomplete="off"></div>
          <div class="field"><label for="postal">PIN code</label><input id="postal" required inputmode="numeric" autocomplete="off"></div>
          <div class="field full"><label for="payment">Demo payment method</label><select id="payment"><option value="demo_cod">Cash on delivery (demo)</option><option value="demo_card">Test card (no card details)</option></select></div>
        </div>
        <p><button class="btn" type="submit">Place demo order</button></p>
      </form>
      <aside class="summary"><h2>Order summary</h2>${rows.map(p=>`<div class="summary-line"><span>${p.name} × ${p.quantity}</span><strong>${money(p.price*p.quantity)}</strong></div>`).join("")}
        <div class="summary-line summary-total"><span>Total</span><strong>${money(cartValue())}</strong></div>
      </aside>
    </div>`;
  pushEcommerceEvent("begin_checkout",{currency:"INR",value:cartValue(),items:rows.map(p=>itemForGA(p,p.quantity))});
  document.getElementById("checkout-form").addEventListener("submit",e=>{
    e.preventDefault();
    const items=cartDetails().map(p=>itemForGA(p,p.quantity));
    const value=cartValue(),transactionId="DEMO-"+Date.now();
    pushEcommerceEvent("add_shipping_info",{currency:"INR",value,shipping_tier:"Standard",items});
    pushEcommerceEvent("add_payment_info",{currency:"INR",value,payment_type:document.getElementById("payment").value,items});
    const order={transaction_id:transactionId,value,currency:"INR",items,created_at:new Date().toISOString()};
    sessionStorage.setItem("demoOrder",JSON.stringify(order));
    location.href="thankyou.html";
  });
}
function renderThankYou(){
  const root=document.getElementById("thankyou-content");if(!root)return;
  let order;try{order=JSON.parse(sessionStorage.getItem("demoOrder")||"null")}catch{}
  if(!order){root.innerHTML='<div class="empty"><h2>No recent demo order found</h2><a class="btn" href="products.html">Continue shopping</a></div>';return}
  root.innerHTML=`<div class="success"><div class="success-icon">✅</div><h1>Thank you for your order!</h1><p>Your demo order has been placed successfully.</p><p><strong>Order ID: ${order.transaction_id}</strong></p><p class="price">${money(order.value)}</p><a class="btn" href="products.html">Continue shopping</a></div>`;
  if(sessionStorage.getItem("purchaseTracked")!==order.transaction_id){
    pushEcommerceEvent("purchase",order);
    sessionStorage.setItem("purchaseTracked",order.transaction_id);
    localStorage.removeItem("demoCart");updateCartCount();
  }
}
document.addEventListener("DOMContentLoaded",()=>{
  updateCartCount();
  if(document.getElementById("product-grid")){renderProductCards();trackViewItemList()}
  renderProductDetail();renderCart();renderCheckout();renderThankYou();
});
