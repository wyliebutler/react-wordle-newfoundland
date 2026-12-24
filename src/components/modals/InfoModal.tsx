import { Cell } from '../grid/Cell'
import { BaseModal } from './BaseModal'

type Props = {
  isOpen: boolean
  handleClose: () => void
}

export const InfoModal = ({ isOpen, handleClose }: Props) => {
  return (
    <BaseModal
      title="How to play NL Wordle"
      isOpen={isOpen}
      handleClose={handleClose}
    >
      <p className="text-sm text-gray-500 dark:text-gray-300">
        Guess the word in 6 tries. After each guess, the colour of the tiles
        will change to show how close your guess was to the word. Every daily
        answer comes from the{' '}
        <span className="font-semibold text-gray-700 dark:text-gray-100">
          Dictionary of Newfoundland English
        </span>{' '}
        — standard 5-letter English words work as guesses too!
      </p>

      <div className="mb-1 mt-4 flex justify-center">
        <Cell
          isRevealing={true}
          isCompleted={true}
          value="D"
          status="correct"
        />
        <Cell value="R" isCompleted={true} />
        <Cell value="O" isCompleted={true} />
        <Cell value="O" isCompleted={true} />
        <Cell value="K" isCompleted={true} />
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-300">
        The letter D is in the word and in the correct spot.
      </p>

      <div className="mb-1 mt-4 flex justify-center">
        <Cell value="S" isCompleted={true} />
        <Cell value="C" isCompleted={true} />
        <Cell
          isRevealing={true}
          isCompleted={true}
          value="O"
          status="present"
        />
        <Cell value="F" isCompleted={true} />
        <Cell value="F" isCompleted={true} />
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-300">
        The letter O is in the word but in the wrong spot.
      </p>

      <div className="mb-1 mt-4 flex justify-center">
        <Cell value="J" isCompleted={true} />
        <Cell value="A" isCompleted={true} />
        <Cell value="N" isCompleted={true} />
        <Cell value="N" isCompleted={true} />
        <Cell isRevealing={true} isCompleted={true} value="Y" status="absent" />
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-300">
        The letter Y is not in the word in any spot.
      </p>

      <p className="mt-6 text-sm italic text-gray-500 dark:text-gray-300">
        This is an open source Newfoundland &amp; Labrador edition of the word
        guessing game we all know and love -{' '}
        <a
          href="https://github.com/wyliebutler/react-wordle-newfoundland"
          className="font-bold underline"
        >
          check out the code here
        </a>
      </p>
    </BaseModal>
  )
}
