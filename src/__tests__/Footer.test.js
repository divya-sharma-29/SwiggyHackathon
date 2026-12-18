import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "../components/Footer";

// test case to check if the footer page is loaded into dom or not
test("Checking if the footer page loads or not", () => {
  // 1. render the component onto the "jsdom"
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

  const headings = screen.getAllByRole("heading");

  //   assertion to find whether headings are inside the document or not
  expect(headings.length).toBeGreaterThan(0);
  headings.forEach((heading) => expect(heading).toBeInTheDocument());
});
