const randomRange = (min, max) => {
    return Math.random() * (max - min) + min;
}

const randomRangeInt = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const snowflakes = Array.from({ length: 40 }, () => ({
    left: Math.random() * 100 + "%",
    size: randomRangeInt(4, 10) + "px",
    duration: randomRange(10, 20) + "s",
    delay: randomRange(-20, 0) + "s",
    drift: randomRange(-100, 100) + "px",
}))


function Snow() {
    return (
        <div className="snow" aria-hidden="true">
            {/*<span className="snowflake" />*/}
            
            { snowflakes.map((flake, idx) => (
                <span 
                className="snowflake" 
                style={{'--size': `${flake.size}`, '--left': `${flake.left}`, '--duration': `${flake.duration}`, '--delay': `${flake.delay}`, '--drift': `${flake.drift}` }} 
                key={idx} />
            )) }
        </div>
    )
}

export default Snow;