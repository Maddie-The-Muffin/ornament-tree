const year = new Date().getFullYear();

function Footer({ onOpenPrivacy }) {
    return (
        <footer>
            <svg
                viewBox="0 0 2400 150"
                className="footer-snow"
                xmlns="http://www.w3.org/2000/svg"
                fill="white"
                stroke="white"
                preserveAspectRatio="xMidYMax slice"
                aria-hidden="true"
            >
                {/* snow ground */}
                <rect y="100" width="100%" height="50" />
                <ellipse cx="300" cy="110" rx="120" ry="30" />
                <ellipse cx="500" cy="140" rx="180" ry="75" />
                <ellipse cx="700" cy="130" rx="200" ry="50" />
                <ellipse cx="1000" cy="120" rx="200" ry="50" />
                <ellipse cx="1200" cy="110" rx="150" ry="30" /> {/* middle */}
                <ellipse cx="1400" cy="120" rx="170" ry="60" />
                <ellipse cx="1600" cy="110" rx="220" ry="25" />
                <ellipse cx="1900" cy="120" rx="180" ry="40" />
                <ellipse cx="2100" cy="130" rx="200" ry="60" />
                

            </svg>
            <p className="footer-text">&copy; {year} | Built by <a href="https://maddietavares.dev">Madilyn Tavares</a> | <button type="button" className="link-button" onClick={onOpenPrivacy}>Privacy Policy</button></p>
        </footer>
    )
}

export default Footer;