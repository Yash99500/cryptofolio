import { useParams } from "react-router-dom";

function Portfolio() {
    const { portfolioId } = useParams();

    return <h1>Portfolio: {portfolioId}</h1>;
}

export default Portfolio;