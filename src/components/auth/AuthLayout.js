import React from 'react';
import { GreekKey } from '../common';
import SEO from '../SEO';
import Chef from '../../img/chef.webp';

// The chef on one side, the form on the other.
function AuthLayout({ page, title, text, children }) {
  return (
    <>
      <SEO title={page} noindex />
      <div className="auth">
        <section className="auth__welcome">
          <div><h1>{title}</h1><p>{text}</p></div>
          <img src={Chef} alt="" />
        </section>
        <section className="auth__form"><div>{children}</div></section>
      </div>
      <GreekKey />
    </>
  );
}

export default AuthLayout;
