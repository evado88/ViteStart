import React from "react";
import { Link } from "react-router-dom";
import Assist from "../classes/assist";
import './ticker.css'

// icon: a Font Awesome class such as "fa fa-money" (optional)
// url:  when given, the whole ticker becomes a link to that page (optional)
export const Ticker = ({ title, value, color, icon, url }) => {

  const card = (
    /* start ticker */
    <div className="card comp-card">
      <div className="card-body">
        <div className="row align-items-center">
          <div className="col">
            <div className="ticker-head">
              <h4 className="info-box-title">{title}</h4>
              {icon && (
                <span className={`ticker-icon l-bg-${color}`} aria-hidden="true">
                  <i className={icon}></i>
                </span>
              )}
            </div>
            <h3 className={`mt-1 mb-1 info-box-title col-${color}`} title={value}>
              {/* may break between the currency and the amount, never inside the amount */}
              {String(value).split(/[\s ]+/).map((part, i) => (
                <React.Fragment key={i}>
                  {i ? " " : ""}
                  <span className="ticker-part">{part}</span>
                </React.Fragment>
              ))}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );

  return url ? (
    <Link to={url} className="ticker-link" aria-label={`${title} — view details`}>
      {card}
    </Link>
  ) : (
    card
  );
};
