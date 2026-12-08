import { Truck } from "lucide-react";

export function Delivery({ onRequest }: { onRequest: () => void }) {
  return <>
    <div className="page-band"><div className="wrap band-inner"><h1>Условия доставки</h1><Truck aria-hidden="true" /></div></div>
    <main className="delivery-page">
      <div className="delivery-content">
        <section>
          <h2>Доставка из мотосалонов</h2>
          <p>Специальные условия действуют на доставку из мотосалонов в следующих городах.</p>
          <ul className="cities"><li>Москва</li><li>Воронеж</li><li>Ростов-на-Дону</li><li>Краснодар</li><li>Пятигорск</li></ul>
        </section>
        <section><h2>Доставка из салона по городу</h2>
          <table aria-label="Тарифы доставки по городу"><tbody>
            <tr><th>Доставка заказа на сумму от 7 000 ₽</th><td>Бесплатно</td></tr>
            <tr><th>Доставка заказа на сумму менее 7 000 ₽</th><td>490 ₽</td></tr>
            <tr><th>Срочная доставка в день заказа</th><td>1 000 ₽</td></tr>
          </tbody></table>
          <p>Срочная доставка доступна только при наличии товара на складе и свободного транспорта.</p>
        </section>
        <section><h2>Доставка из салона за пределы города</h2>
          <p>Менеджер уточнит возможность доставки и рассчитает её стоимость при оформлении заказа.</p>
        </section>
        <section><h2>Доставка по России</h2>
          <table aria-label="Тарифы доставки по России"><tbody>
            <tr><th>Заказ от 7 000 ₽ до пункта выдачи ПЭК, СДЭК, Байкал Сервис или КИТ*</th><td>Бесплатно</td></tr>
            <tr><th>Заказ менее 7 000 ₽ через те же транспортные компании</th><td>По тарифам ТК</td></tr>
            <tr><th>Доставка другими транспортными компаниями</th><td>По тарифам ТК</td></tr>
          </tbody></table>
          <p className="footnote">* Для Сибирского и Дальневосточного федеральных округов, Ямало-Ненецкого и Ханты-Мансийского автономных округов и труднодоступных регионов условия согласуются с менеджером.</p>
        </section>
        <div className="shipping-cta"><p>Чтобы узнать стоимость и сроки для вашего города, оставьте заявку.</p><button className="primary" onClick={onRequest}>Оформить доставку</button></div>
      </div>
    </main>
  </>;
}
