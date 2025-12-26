"use client";

import {
  COULD_NOT_EXTRCT_TRANSACTION_ERROR,
  COULD_NOT_GENERATE_REPORT_ERROR,
  ERROR,
  GENERATE_REPORT_MESSAGE,
  HOME_ROUTE,
  SUCCESSFULL_REPORT_MESSAGE,
  SUMMARY_ROUTE,
  SWIPE_THRESHOLD,
  TAP_THRESHOLD,
} from "@/lib/constants/ui";
import { useStatus } from "@/lib/context/StatusContext";
import { useExtraction } from "@/lib/context/ExtractionContext";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { GroupedTransactions, RegularityType, Transaction } from "@/types";
import { CheckIcon, FireIcon, PizzaIcon } from "@/components/MyIcons";
import EditModal from "@/components/EditModal";
import TransactionsModal from "@/components/TransactionsModal";
import NoticedReport from "./NoticedReport";

const Categorize: React.FC<{
  transactionsToReview?: Transaction[];
  onComplete?: () => void;
  setCategorized?: React.Dispatch<React.SetStateAction<Transaction[]>>;
}> = ({ transactionsToReview, onComplete, setCategorized }) => {
  const {
    extractions,
    setExtractions,
    analysisPeriod,
    setReport,
    isHydrated,
    report,
  } = useExtraction();
  const { setStatus } = useStatus();
  const router = useRouter();
  const [extractionsToReview, setExtractionsToReview] = useState<
    Transaction[] | null
  >(null);
  const [groupedTransactions, setGroupedTransactions] = useState<
    GroupedTransactions[]
  >([]);
  const [swipeState, setSwipeState] = useState({
    x: 0,
    y: 0,
    opacityX: 0,
    opacityY: 0,
  });
  const [cardStyle, setCardStyle] = useState({});
  const [groupToEditCategory, setGroupToEditCategory] =
    useState<GroupedTransactions | null>(null);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [remainingTotal, setRemainingTotal] = useState<number>(0);
  const [expandedMerchant, setExpandedMerchant] = useState<string | null>(null);
  const [transactionsModalOpen, setTransactionsModalOpen] = useState(false);
  const [selectedGroupForModal, setSelectedGroupForModal] =
    useState<GroupedTransactions | null>(null);

  //refs
  // card that holds a group/transaction
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  // store isDraggin without causing a rerender
  const isDragging = useRef<boolean>(false);
  // null since we want to be able to track if it
  // is the first time and with 0 we cannot do that
  // since a group length could be 0
  const initialGroupCount = useRef<number | null>(null);

  // Initialize remaining total on component mount or when extractionsToReview changes
  useEffect(() => {
    if (extractionsToReview && extractionsToReview.length > 0) {
      const total = extractionsToReview.reduce(
        (sum, t) => sum + (t.amount || 0),
        0
      );
      setRemainingTotal(total);
    }
  }, [extractionsToReview]);

  // get all the categories that the ai suggested plus any custom ones
  // from the user
  const allCategories = useMemo(() => {
    // set to avoid duplicates
    const categoriesSet = new Set<string>([
      ...(extractionsToReview?.map((t) => t.category) || []),
      ...customCategories,
    ]);
    // convert set back to array
    return Array.from(categoriesSet);
  }, [extractionsToReview, customCategories]);

  /**
   * When a user clicks the div with the mouse
   * @param event pointer event
   * @returns nothing, just capture the pointer for future events
   */
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // Ignore if clicking on a button
    if ((event.target as HTMLElement).tagName === "BUTTON") return;
    // make sure the ref has a card
    if (!cardRef.current) return;
    // we are initiating the drag
    isDragging.current = true;
    // get the position of the mouse
    startPos.current = { x: event.clientX, y: event.clientY };
    // as long as the pointer is down, all future pointer events will use
    // this pointer id to tie it to this element even if it goes
    // outside the bounds of the element
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  /**
   * When a user moves the pointer while holding down the mouse
   * @param event pointer event for the div
   * @returns nothing, just update the card position and style as we drag
   */
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    // make sure we are dragging and we have a card
    if (!isDragging.current || !cardRef.current) return;
    // constants
    const ROTATION_CONSTANT = 0.1;
    const OPACITY_CONSTANT = 0.9;
    // how far are we from the start
    // remember we set startpos as soon we we click down
    const deltaX = event.clientX - startPos.current.x; // ex: 40px to the right
    const deltaY = event.clientY - startPos.current.y; // ex: 30 px to the top
    // while rotating add a little roataion
    const rotation = deltaX * ROTATION_CONSTANT;

    let newOpacityX = 0;
    let newOpacityY = 0;

    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    if (absDeltaX > absDeltaY) {
      // x > y so
      // movement was more horizontal
      // the farther you are the more opacity horizontally (lighter)
      newOpacityX = Math.min(absDeltaX / SWIPE_THRESHOLD, 1) * OPACITY_CONSTANT;
    } else {
      // x < y so
      // movement was more vertical
      // the farther you are the more opacity vertically (lighter)
      newOpacityY = Math.min(absDeltaY / SWIPE_THRESHOLD, 1) * OPACITY_CONSTANT;
    }
    // set the swipe state with useState to cause a rerender
    // so that the style updates
    setSwipeState({
      x: deltaX,
      y: deltaY,
      opacityX: newOpacityX,
      opacityY: newOpacityY,
    });
    setCardStyle({
      transform: `translate(${deltaX}px, ${deltaY}px) rotate(${rotation}deg)`,
      transition: "none",
    });
  };

  /**
   * User double click so open modal to select category
   */
  const handleEditCategoryDoubleClick = () => {
    setGroupToEditCategory(groupedTransactions[0]);
    backToDefaultStyleAndState();
  };

  /**
   * When a user releases the pointer after dragging
   * @param event pointer event for the div
   * @returns nothing, just update the card position and style as we drag and decide
   * if it was a swipe or a tap
   */
  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    // make sure we have a card
    if (!cardRef.current) return;
    // we are no longer dragging
    isDragging.current = false;
    // release the pointer capture since we are done dragging
    event.currentTarget.releasePointerCapture(event.pointerId);

    // how far are we from the start
    // remember we set startpos as soon we we click down
    const deltaX = event.clientX - startPos.current.x; // ex: 40px to the right
    const deltaY = event.clientY - startPos.current.y; // ex: 30 px to the top
    // we want to differentiate between a swipe and a tap
    // tap is for category selection
    // swipe is for categorization (keep, treat, cut)
    const isTap =
      Math.abs(deltaX) < TAP_THRESHOLD && Math.abs(deltaY) < TAP_THRESHOLD;

    const currentGroup = groupedTransactions[0];
    // make sure we at least have a current group
    if (!currentGroup) return;

    // now we are in swipe mode
    // deleta X positive means right swipe
    if (deltaX > SWIPE_THRESHOLD) handleKeepCutOrTreat(currentGroup, "keep");
    // deta X negative means left swipe
    else if (deltaX < -SWIPE_THRESHOLD)
      handleKeepCutOrTreat(currentGroup, "cut");
    // delta Y positive means swipe down
    else if (deltaY > SWIPE_THRESHOLD)
      handleKeepCutOrTreat(currentGroup, "treat");
    // did not meet any threshold so go back to original position
    else backToDefaultStyleAndState();
  };

  /**
   * reset the card style and swipe state back to default (center original position)
   * with a little animation
   */
  const backToDefaultStyleAndState = () => {
    // set styling back to original
    // animation to go back to center
    setCardStyle({
      transition: "transform 0.3s ease-in-out",
      transform: "translate(0, 0) rotate(0deg)",
    });
    // reset swipe state
    setSwipeState({ x: 0, y: 0, opacityX: 0, opacityY: 0 });
  };

  /**
   * update the trnasactions in the current group to their
   * keep, treat or cut type and also update the category and
   * extractiosn context
   * @param group the group we want to set to keep, treat or cut
   * @param type keep, treat or cut
   */
  const handleKeepCutOrTreat = (
    group: GroupedTransactions,
    type: RegularityType
  ) => {
    // Calculate the amount to subtract (sum of amounts in this group)
    const amountToSubtract =
      extractionsToReview
        ?.filter((t) => group.originalIds.includes(t.id))
        .reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

    if (setCategorized && extractionsToReview) {
      setCategorized(
        extractionsToReview.map((transaction) => {
          if (group.originalIds.includes(transaction.id)) {
            transaction.category = group.category;
            transaction.regularityType = type;
          }
          return transaction;
        })
      );
    } else {
      setExtractions((prevTransactions) =>
        prevTransactions.map((transaction) => {
          if (group.originalIds.includes(transaction.id)) {
            transaction.category = group.category;
            transaction.regularityType = type;
          }
          return transaction;
        })
      );
    }

    // Update remaining total
    setRemainingTotal((prev) => Math.max(0, prev - amountToSubtract));

    // move and rotate the card based on the type
    let transform;
    if (type === "keep") {
      transform = `translateX(${window.innerWidth}px) rotate(30deg)`;
    } else if (type == "cut") {
      transform = `translateX(-${window.innerWidth}px) rotate(-30deg)`;
    } else {
      transform = `translateY(${window.innerHeight}px) rotate(10deg)`;
    }

    // set the card style to animate it out
    setCardStyle({
      transition: "transform 0.5s ease-out",
      transform,
      opacity: 0,
    });
    // after the animate rest the swipe state
    // to move one to the next card
    setSwipeState({ x: 0, y: 0, opacityX: 0, opacityY: 0 });

    // after animation move to the next card
    setTimeout(() => {
      // remove the current group from the list
      setGroupedTransactions((prevTransactions) =>
        prevTransactions.filter(
          (transaction) => transaction.merchant !== group.merchant
        )
      );
      setCardStyle({});
    }, 0);
  };

  /**
   * Turn AI guess into a string verdict
   * @param transaction transaction to get AI verdict for
   * @returns predicted verdict string
   */
  const getAiVerdictForRecurringOrOneTime = (transaction?: Transaction) => {
    // no tranasctions doesn't really matter what we put
    // user wont see this
    if (!transaction) return "Frequent";
    // recurring tranasctions
    if (transaction.aiGuess.isRecurring) return "Recurring";
    // one-time tranasctions
    if (transaction.aiGuess.isOneTime) return "One-Time";
    // otherwise default to frequent
    return "Frequent";
  };

  /**
   * close the edit modal
   */
  const closeEditModal = () => {
    setGroupToEditCategory(null);
  };

  /**
   * make sure to update the category of the group and add any new
   * category to the custom categories list if needed
   * @param newCategory category that we want to categorize the group with
   */
  const handleEditCategorySave = (newCategory: string) => {
    if (groupToEditCategory) {
      const updatedGroups = groupedTransactions.map((group) => {
        if (group.merchant === groupToEditCategory.merchant) {
          return { ...group, category: newCategory };
        }
        return group;
      });
      setGroupedTransactions(updatedGroups);

      // also update custom categories if it's a new one
      // make sure it is not already in the list and not empty
      if (!allCategories.includes(newCategory) && newCategory.trim() !== "") {
        setCustomCategories((prev) => [...prev, newCategory]);
      }

      // close the modal
      closeEditModal();
    }
  };

  const getTransactionsWithRegularityType = (): Transaction[] => {
    return extractions?.filter((t) => t.regularityType !== undefined) || [];
  };

  const run = async (cancelled: boolean) => {
    setStatus({
      kind: "loading",
      message: GENERATE_REPORT_MESSAGE,
    });
    // get transactions that have a regularity type
    const transactionsToReport = getTransactionsWithRegularityType();
    // make sure we have transactions to report
    if (transactionsToReport.length === 0) {
      setStatus({
        kind: ERROR,
        message: COULD_NOT_GENERATE_REPORT_ERROR,
      });
      return;
    }

    try {
      // get the number of months from analysis period
      // as a number eg: 2 for 2 months
      const months = parseInt(analysisPeriod, 10) || 1;
      // fetch the report server side
      const response = await fetch("/api/report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          // pass in only transactions with regularity type
          transactions: transactionsToReport,
          months,
        }),
      });
      // handle error
      if (!response.ok) {
        console.error(
          "Failed to generate report:",
          response.status,
          await response.text().catch(() => response.statusText)
        );
        // cancel check only matters after the fetch
        // only set the status if we are not cancelled
        // meaning that the user is still active and component
        // mounted
        if (!cancelled) {
          // set error and replace the route
          setStatus({
            kind: ERROR,
            message: COULD_NOT_GENERATE_REPORT_ERROR,
          });
          router.replace(HOME_ROUTE);
        }
        return;
      }

      // If you need the report, read it here:
      const report = await response.json();

      if (!cancelled) {
        // only set report if it has not been cancelled
        setReport(report);
        setStatus({ kind: "success", message: SUCCESSFULL_REPORT_MESSAGE });
        router.replace(SUMMARY_ROUTE);
      }
    } catch (err) {
      console.error("Error generating report:", err);
      if (!cancelled) {
        setStatus({
          kind: ERROR,
          message: COULD_NOT_GENERATE_REPORT_ERROR,
        });
        router.replace(HOME_ROUTE);
      }
    }
  };

  /**
   * if we have the extractions then filter them by
   * those without a regularity type and if not then
   * set the status and return back to upload
   */
  useEffect(() => {
    // dont continue until hydration is done
    if (!isHydrated) return;
    console.log("Extractions changed:", extractions);
    // make sure we have transactions if we are in this page
    if ((!extractions || extractions.length === 0) && !transactionsToReview) {
      setStatus({ kind: ERROR, message: COULD_NOT_EXTRCT_TRANSACTION_ERROR });
      router.replace(HOME_ROUTE);
    } else {
      // we don't want to rebuild the groups if we already have them
      if (initialGroupCount.current !== null) return;
      let toReview;
      if (transactionsToReview) {
        toReview = [...transactionsToReview];
      } else {
        toReview = extractions.filter(
          (extraction) => !extraction.regularityType
        );
      }

      console.log("Total extractions:", extractions.length);
      console.log("To review:", toReview.length);
      console.log("To review sample:", toReview.slice(0, 5));
      // this means we have extractions but they have all been categorized
      if (toReview.length === 0) {
        let cancelled = false; // guard for unmount / dep changes
        run(cancelled);
        return () => {
          cancelled = true;
        };
      } else {
        setExtractionsToReview(toReview);
        const groups: Record<string, GroupedTransactions> = {};
        // essentially grouping by merchange
        toReview?.forEach((tranasction) => {
          const key = tranasction.merchant;
          if (!groups[key]) {
            groups[key] = {
              merchant: tranasction.merchant, // merchant will never change if in the same group
              count: 0, // set to 1 since we will set to 1 later down in the code
              totalAmount: 0, // prevents from having to do an if/else statement
              category: tranasction.category, // same as merchant so we can set here to avoid redundacy
              originalIds: [],
            };
          }
          // whether the group already exists or not we will
          // will always need to update these values
          // to ensure that every transaction is in a group
          groups[key].count++;
          groups[key].totalAmount += tranasction.amount;
          groups[key].originalIds.push(tranasction.id);
        });
        // iterated over every tranasction so now we can add our groups
        // we only care about the values not the key because the key is
        // in the value and is always unique with every key
        const groupsArray = Object.values(groups);
        setGroupedTransactions(groupsArray);
        if (initialGroupCount.current === null) {
          initialGroupCount.current = groupsArray.length;
        }
      }
    }
  }, [
    extractions,
    transactionsToReview,
    setStatus,
    router,
    setGroupedTransactions,
  ]);

  useEffect(() => {
    // extractionsToReview is the list that lets us know that we
    // came to this page with extractions to review
    // if it is empty then groupedTranasction will be empty as well
    // and that will mean that there is no tranasctions to categorize
    if (
      groupedTransactions.length === 0 &&
      extractionsToReview &&
      extractionsToReview.length > 0
    ) {
      let cancelled = false; // guard for unmount / dep changes

      if (onComplete) {
        onComplete();
      } else {
        run(cancelled);
      }

      // cleanup we mark cancelled as true so
      // that we don't try to update state while user could
      // potentially be navigating away
      return () => {
        cancelled = true;
      };
    }
  }, [
    groupedTransactions.length,
    analysisPeriod,
    extractionsToReview,
    router,
    setStatus,
  ]);

  // while we redirect don't show anything
  if (!extractions) return null;

  console.log("Grouped Transactions:", extractions);

  // current group to review
  const currentGroup = groupedTransactions[0];

  // if initial group count is not null or undefined then use that value
  // otherwise use group transaction length
  // if group transaction length is a falsely value (0, null, undefined)
  // then return 1 so that total groups is never null
  const totalGroups =
    (initialGroupCount.current ?? groupedTransactions.length) || 1;
  // number of groups that have been completed
  const completedGroups = totalGroups - groupedTransactions.length;

  // progress percentage
  const progressPercentage = Math.min(
    (completedGroups / totalGroups) * 100,
    100
  );

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center p-4 text-slate-800 dark:text-slate-100">
      {report && Object.values(report).length > 0 && <NoticedReport />}
      <div className="w-full text-center mb-4 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Total Remaining
        </p>
        <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
          ${remainingTotal.toFixed(2)}
        </p>
      </div>
      <h2 className="text-2xl font-bold text-center mb-1 text-slate-900 dark:text-slate-100">
        Review Your Spending
      </h2>
      <p className="text-slate-600 dark:text-slate-300 text-center mb-4">
        Swipe to categorize transaction groups.
      </p>
      <div className="w-full h-4 bg-slate-200 dark:bg-slate-700 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>

      <div className="relative w-full h-64 flex justify-center items-center mb-6">
        <div className="absolute inset-0 flex justify-center items-center text-white dark:text-slate-100 font-bold max-md:text-xl text-3xl uppercase tracking-wider select-none">
          <div
            style={{ opacity: swipeState.x > 0 ? swipeState.opacityX : 0 }}
            className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500 dark:from-emerald-600/0 dark:to-emerald-600 rounded-2xl flex justify-end items-center pr-8 transition-opacity"
          >
            Keep
          </div>
          <div
            style={{ opacity: swipeState.x < 0 ? swipeState.opacityX : 0 }}
            className="absolute inset-0 bg-gradient-to-l from-red-500/0 to-red-500 dark:from-red-600/0 dark:to-red-600 rounded-2xl flex justify-start items-center pl-8 transition-opacity"
          >
            Reduce / Eliminate
          </div>
          <div
            style={{ opacity: swipeState.y > 0 ? swipeState.opacityY : 0 }}
            className="absolute inset-0 bg-gradient-to-b from-amber-500/0 to-amber-500 dark:from-amber-600/0 dark:to-amber-600 rounded-2xl flex justify-center items-end pb-8 transition-opacity"
          >
            Treat
          </div>
        </div>
        {/* This is to give the effect that the next card is behind the top card */}
        {groupedTransactions
          .slice(0, 2)
          .reverse()
          .map((group, index) => {
            const isTopCard =
              index === groupedTransactions.slice(0, 2).length - 1;
            console.log(
              "Is top card:",
              isTopCard,
              "for group:",
              group.merchant
            );
            const firstTransaction = extractionsToReview?.find(
              (t) => t.id === group.originalIds[0]
            );
            return (
              <div
                key={group.merchant}
                ref={isTopCard ? cardRef : null}
                onPointerDown={isTopCard ? handlePointerDown : undefined}
                onPointerMove={isTopCard ? handlePointerMove : undefined}
                onPointerUp={isTopCard ? handlePointerUp : undefined}
                onDoubleClick={
                  isTopCard ? handleEditCategoryDoubleClick : undefined
                }
                className="absolute w-11/12 h-full bg-white rounded-2xl shadow-lg border border-slate-200 p-6 flex flex-col justify-between cursor-grab touch-none dark:bg-slate-900 dark:border-slate-700"
                style={
                  isTopCard
                    ? cardStyle
                    : {
                        transform: `scale(${
                          1 - 0.05 * (1 - index)
                        }) translateY(${-10 * (1 - index)}px)`,
                        transition: "transform 0.3s",
                      }
                }
              >
                <div>
                  <div className="flex max-md:flex-col justify-between items-start">
                    <div className="max-w-[70%]">
                      <p className="max-md:text-xl text-2xl font-bold truncate text-slate-900 dark:text-slate-100">
                        {group.merchant}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {group.count} transaction{group.count > 1 ? "s" : ""}
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
                      ${group.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                    AI Category:{" "}
                    <span className="font-semibold bg-slate-100 px-2 py-1 rounded dark:bg-slate-800 dark:text-slate-100">
                      {group.category}
                    </span>
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    AI Verdict:{" "}
                    <span className="font-semibold">
                      {getAiVerdictForRecurringOrOneTime(firstTransaction)}
                    </span>
                  </p>
                  {/* Expand/Collapse Button */}
                  {group.count > 1 && isTopCard && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setSelectedGroupForModal(group);
                        setTransactionsModalOpen(true);
                      }}
                      className="mt-3 text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold pointer-events-auto"
                    >
                      Show {group.count} Transactions
                    </button>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Double tap to set your own category
                  </p>
                </div>
              </div>
            );
          })}
      </div>
      <div className="flex justify-around w-full max-w-xs">
        <button
          onClick={() => handleKeepCutOrTreat(currentGroup, "cut")}
          className="flex flex-col items-center text-red-500 hover:text-red-700 transition-colors"
        >
          <div className="w-16 h-16 rounded-full border-2 border-red-300 bg-red-50 flex justify-center items-center dark:border-red-700 dark:bg-red-900/30">
            <FireIcon className="w-8 h-8" />
          </div>
          <span className="font-bold mt-2">Reduce</span>
        </button>
        <button
          onClick={() => handleKeepCutOrTreat(currentGroup, "treat")}
          className="flex flex-col items-center text-amber-500 hover:text-amber-700 transition-colors"
        >
          <div className="w-16 h-16 rounded-full border-2 border-amber-300 bg-amber-50 flex justify-center items-center dark:border-amber-700 dark:bg-amber-900/30">
            <PizzaIcon className="w-8 h-8" />
          </div>
          <span className="font-bold mt-2">Treat</span>
        </button>
        <button
          onClick={() => handleKeepCutOrTreat(currentGroup, "keep")}
          className="flex flex-col items-center text-emerald-500 hover:text-emerald-700 transition-colors"
        >
          <div className="w-16 h-16 rounded-full border-2 border-emerald-300 bg-emerald-50 flex justify-center items-center dark:border-emerald-700 dark:bg-emerald-900/30">
            <CheckIcon className="w-8 h-8" />
          </div>
          <span className="font-bold mt-2">Keep</span>
        </button>
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400 mt-6 text-center max-w-sm">
        <p>
          <span className="font-bold">Keep:</span> Regular / Essential expenses.
        </p>
        <p>
          <span className="font-bold">Treat:</span> Non-essential, enjoyable
          purchases.
        </p>
        <p>
          <span className="font-bold">Reduce:</span> Things you can reduce or
          eliminate.
        </p>
      </div>
      {groupToEditCategory && (
        <EditModal
          group={groupToEditCategory}
          allCategories={allCategories}
          onSave={handleEditCategorySave}
          onClose={closeEditModal}
        />
      )}
      {selectedGroupForModal && (
        <TransactionsModal
          transactions={
            extractionsToReview?.filter((t) =>
              selectedGroupForModal.originalIds.includes(t.id)
            ) || []
          }
          merchant={selectedGroupForModal.merchant}
          isOpen={transactionsModalOpen}
          onClose={() => {
            setTransactionsModalOpen(false);
            setSelectedGroupForModal(null);
          }}
        />
      )}
    </div>
  );
};

export default Categorize;
