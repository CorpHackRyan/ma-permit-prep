import { Link } from 'react-router'
import styles from './HomePage.module.css'

export function HomePage() {
  return (
    <>
      <h1>Get ready for your learner's permit</h1>
      <p className={styles.lede}>
        Everything on the Massachusetts permit test comes from the Driver's Manual. Study it here one topic at a time.
      </p>

      <section className={styles.facts} aria-labelledby="exam-facts">
        <h2 id="exam-facts">About the test</h2>
        <dl className={styles.factGrid}>
          <div>
            <dt>Questions</dt>
            <dd>25</dd>
          </div>
          <div>
            <dt>To pass</dt>
            <dd>18 correct</dd>
          </div>
          <div>
            <dt>Time limit</dt>
            <dd>25 min</dd>
          </div>
        </dl>
        <p className={styles.source}>
          Big topics: alcohol, suspensions, Junior Operator License rules, rules of the road, and road signs.
          <br />
          Source: Massachusetts Driver's Manual (rev. 08/2026), Ch. 1, p. 16.
        </p>
      </section>

      <Link to="/practice" className={styles.cta}>
        Start practicing
      </Link>
    </>
  )
}
