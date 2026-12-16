import { Camera, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Link className="footer-brand-name" to="/#home">
            우리동네 물건 대여
          </Link>
          <p>이웃과 필요한 물건을 나누는 서비스</p>
        </div>
        <nav className="footer-shortcuts" aria-label="바로가기">
          <h2 className="footer-heading">바로가기</h2>
          <ul className="footer-link-list">
            <li>
              <a
                className="footer-social-link"
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="인스타그램"
                title="인스타그램"
              >
                <Camera size={24} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                className="footer-social-link"
                href="https://pf.kakao.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="카카오채널"
                title="카카오채널"
              >
                <MessageCircle size={24} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
        <div className="footer-contact">
          <h2 className="footer-heading">연락처 및 주소</h2>
          <address>대전광역시 서구 둔산로 123, 3층</address>
          <a href="tel:0426338976">042-633-8976</a>
          <a href="mailto:contect@kakai.com">contect@kakai.com</a>
        </div>
        <div className="footer-copyright">
          <p>© {currentYear} 우리동네 물건 대여. 모든 권리 보유.</p>
        </div>
      </div>
    </footer>
  )
}
