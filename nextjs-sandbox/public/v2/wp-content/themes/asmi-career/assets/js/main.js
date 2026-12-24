/**
 * ASMI Career front end. Vanilla JS, loaded deferred. No libraries.
 *
 * 1. Header: sticky state, mobile menu, dropdowns.
 * 2. Hero: without / with ASMI flip.
 * 3. Entrance animations (Fynora timings; see main.css section 11).
 * 4. Rank finder: validation and analytics event.
 * 5. Video pop-up for any [data-video] button.
 * 6. Worry wheel (Ridgen): scrolling turns a wheel of words, one worry per stop.
 * 7. Custom cursor (Halide M07): mouse/trackpad only.
 * 8. Services: expanding panels (Scaliogrow).
 * 9. FAQs: smooth open / close.
 * 10. Engineering hero: priority chips.
 * 11. “Book free session” pop-up form.
 * 12. “Latest updates” drawer.
 * 13. Back to top.
 * 14. Packages: Medical / Engineering price switch.
 */
( () => {
	'use strict';

	const reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' );

	/* 1. Header ---------------------------------------------------------------------- */
	const header = document.querySelector( '[data-header]' );
	const nav = document.querySelector( '[data-nav]' );
	const menuBtn = document.querySelector( '[data-menu-btn]' );

	// Sticky state: a shadow once the page has scrolled past the top bar.
	if ( header ) {
		let ticking = false;
		const update = () => {
			header.classList.toggle( 'is-stuck', window.scrollY > 40 );
			ticking = false;
		};
		window.addEventListener( 'scroll', () => {
			if ( ! ticking ) {
				ticking = true;
				window.requestAnimationFrame( update );
			}
		}, { passive: true } );
		update();
	}

	function closeSubs( except ) {
		document.querySelectorAll( '.nav__item.is-open' ).forEach( ( item ) => {
			if ( item !== except ) {
				item.classList.remove( 'is-open' );
				item.querySelector( '.nav__toggle' )?.setAttribute( 'aria-expanded', 'false' );
			}
		} );
	}

	function setMenu( open ) {
		if ( ! nav || ! menuBtn ) {
			return;
		}
		nav.classList.toggle( 'is-open', open );
		menuBtn.setAttribute( 'aria-expanded', String( open ) );
		const label = menuBtn.querySelector( '[data-menu-label]' );
		if ( label ) {
			label.textContent = open ? 'Close menu' : 'Open menu';
		}
		if ( ! open ) {
			closeSubs();
		}
	}

	menuBtn?.addEventListener( 'click', () => setMenu( menuBtn.getAttribute( 'aria-expanded' ) !== 'true' ) );

	// Dropdown ▾ buttons.
	document.querySelectorAll( '.nav__toggle' ).forEach( ( toggle ) => {
		toggle.addEventListener( 'click', () => {
			const item = toggle.closest( '.nav__item' );
			const open = ! item.classList.contains( 'is-open' );
			closeSubs( item );
			item.classList.toggle( 'is-open', open );
			toggle.setAttribute( 'aria-expanded', String( open ) );
		} );
	} );

	// Close on outside click, Escape, or a link to an anchor on this page.
	document.addEventListener( 'click', ( event ) => {
		if ( header && ! header.contains( event.target ) ) {
			closeSubs();
			setMenu( false );
		}
	} );
	document.addEventListener( 'keydown', ( event ) => {
		if ( event.key !== 'Escape' ) {
			return;
		}
		const openItem = document.querySelector( '.nav__item.is-open' );
		if ( openItem ) {
			closeSubs();
			openItem.querySelector( '.nav__toggle' )?.focus();
		} else if ( menuBtn?.getAttribute( 'aria-expanded' ) === 'true' ) {
			setMenu( false );
			menuBtn.focus();
		}
	} );
	nav?.addEventListener( 'click', ( event ) => {
		const link = event.target.closest( 'a[href*="#"]' );
		if ( link && link.pathname === window.location.pathname ) {
			setMenu( false );
		}
	} );
	// Keyboard: leaving a dropdown closes it.
	document.querySelectorAll( '.nav__item.has-sub' ).forEach( ( item ) => {
		item.addEventListener( 'focusout', ( event ) => {
			if ( ! item.contains( event.relatedTarget ) ) {
				item.classList.remove( 'is-open' );
				item.querySelector( '.nav__toggle' )?.setAttribute( 'aria-expanded', 'false' );
			}
		} );
	} );

	/* 2. Hero flip ------------------------------------------------------------------- *
	 * without (≈2.5 s) → flip (0.8 s) → with (≈3.5 s) → flip → next pair … in a loop.
	 * Pauses only with the pause button, when the tab is hidden and when the hero is off screen
	 * (hover and focus no longer pause it). With reduced motion, CSS shows the static “with” version
	 * and this never starts.
	 */
	const flip = document.querySelector( '[data-flip]' );
	if ( flip && ! reduced.matches ) {
		const card = flip.querySelector( '[data-flip-card]' );
		const caption = flip.querySelector( '[data-flip-caption]' );
		const text = flip.querySelector( '[data-flip-text]' );
		const pauseBtn = flip.querySelector( '[data-flip-pause]' );
		let pairs = [];
		try {
			pairs = JSON.parse( flip.dataset.pairs || '[]' );
		} catch ( e ) {
			pairs = [];
		}
		const holdFirst = parseInt( flip.dataset.firstMs, 10 ) || 1500; // First “without” only.
		const holdWithout = parseInt( flip.dataset.withoutMs, 10 ) || 2500;
		const holdWith = parseInt( flip.dataset.withMs, 10 ) || 3500;
		const FLIP_MS = 800;

		let index = 0;
		let showingWith = false;
		let angle = 0;
		let timer = 0;
		let dueAt = 0;
		let remaining = holdFirst;
		const blockers = new Set(); // user, hidden, offscreen

		const setCaption = () => {
			if ( ! caption || ! text || ! pairs.length ) {
				return;
			}
			caption.classList.add( 'is-swapping' );
			window.setTimeout( () => {
				text.textContent = pairs[ index ][ showingWith ? 'with' : 'without' ];
				caption.classList.toggle( 'is-with', showingWith );
				flip.classList.toggle( 'is-with', showingWith ); // Number cards show only with ASMI.
				caption.classList.remove( 'is-swapping' );
			}, 200 );
		};

		const step = () => {
			angle += 180;
			showingWith = ! showingWith;
			if ( ! showingWith ) {
				index = ( index + 1 ) % Math.max( pairs.length, 1 );
			}
			card.style.transform = 'perspective(1600px) rotateY(' + angle + 'deg)';
			window.setTimeout( setCaption, FLIP_MS / 2 - 200 );
			schedule( FLIP_MS + ( showingWith ? holdWith : holdWithout ) );
		};

		const schedule = ( ms ) => {
			window.clearTimeout( timer );
			remaining = ms;
			if ( blockers.size ) {
				return;
			}
			dueAt = Date.now() + ms;
			timer = window.setTimeout( step, ms );
		};

		const block = ( reason ) => {
			if ( ! blockers.size ) {
				window.clearTimeout( timer );
				remaining = Math.max( 400, dueAt - Date.now() );
			}
			blockers.add( reason );
		};
		const unblock = ( reason ) => {
			blockers.delete( reason );
			if ( ! blockers.size ) {
				schedule( remaining );
			}
		};

		// No pause on hover or focus (Sagar, 4 Dec 2026): the loop keeps running; the pause button stops it.
		pauseBtn?.addEventListener( 'click', () => {
			const paused = pauseBtn.getAttribute( 'aria-pressed' ) !== 'true';
			pauseBtn.setAttribute( 'aria-pressed', String( paused ) );
			if ( paused ) {
				block( 'user' );
			} else {
				unblock( 'user' );
			}
		} );
		document.addEventListener( 'visibilitychange', () => ( document.hidden ? block( 'hidden' ) : unblock( 'hidden' ) ) );
		if ( 'IntersectionObserver' in window ) {
			new IntersectionObserver( ( entries ) => {
				entries.forEach( ( entry ) => ( entry.isIntersecting ? unblock( 'offscreen' ) : block( 'offscreen' ) ) );
			} ).observe( flip );
		}

		schedule( holdFirst );
	}
	/* 3. Entrance animations ---------------------------------------------------------- *
	 * Same motion as Fynora's GSAP + SplitText + ScrollTrigger setup, without the 125 KB of libraries.
	 * The hero runs on pure CSS (see main.css 11). Below the fold: words are wrapped in spans, CSS
	 * transitions do the movement, an IntersectionObserver starts each element once.
	 * Nothing is hidden when reduced motion is on (see CSS).
	 */
	window.asmiReveal = true;
	if ( ! reduced.matches ) {
		// Wrap each word of a heading in <span class="w"> (keeps inner tags such as the teal highlight).
		const splitWords = ( el ) => {
			let i = 0;
			const walk = ( node ) => {
				[ ...node.childNodes ].forEach( ( child ) => {
					if ( child.nodeType === 3 ) {
						const parts = child.textContent.split( /(\s+)/ );
						if ( parts.length < 2 && ! child.textContent.trim() ) {
							return;
						}
						const frag = document.createDocumentFragment();
						parts.forEach( ( part ) => {
							if ( ! part ) {
								return;
							}
							if ( /^\s+$/.test( part ) ) {
								frag.appendChild( document.createTextNode( part ) );
							} else {
								const w = document.createElement( 'span' );
								w.className = 'w';
								w.style.setProperty( '--i', i++ );
								w.textContent = part;
								frag.appendChild( w );
							}
						} );
						child.replaceWith( frag );
					} else if ( child.nodeType === 1 && ! child.classList.contains( 'w' ) ) {
						walk( child );
					}
				} );
			};
			walk( el );
			el.classList.add( 'is-split' );
		};
		const show = ( el, delay ) => {
			el.style.setProperty( '--rdelay', delay + 's' );
			el.classList.add( 'is-in' );
		};

		// Numbers count up from 0 (every number in the text, e.g. “24 to 72 hrs”, “₹1 to 5 lakh”, “760+”).
		const countUp = ( el ) => {
			if ( el.dataset.counted ) { // Inside two revealing elements: count once.
				return;
			}
			el.dataset.counted = '1';
			const text = el.textContent;
			const parts = text.split( /(\d[\d,]*)/ );
			if ( parts.length < 2 ) {
				return;
			}
			const targets = parts.map( ( p ) => ( /^\d/.test( p ) ? parseInt( p.replace( /,/g, '' ), 10 ) : null ) );
			const delay = ( parseFloat( getComputedStyle( el.closest( '[data-reveal]' ) || el ).getPropertyValue( '--rdelay' ) ) || 0 ) * 1000 + 350;
			const duration = 1400;
			const format = ( n, original ) => ( original.includes( ',' ) ? n.toLocaleString( 'en-IN' ) : String( n ) );
			let start = 0;
			const frame = ( now ) => {
				if ( ! start ) {
					start = now;
				}
				const t = Math.min( 1, ( now - start ) / duration );
				const eased = 1 - Math.pow( 1 - t, 4 ); // Same feel as power3.out.
				el.textContent = parts.map( ( p, k ) => ( targets[ k ] === null ? p : format( Math.round( targets[ k ] * eased ), p ) ) ).join( '' );
				if ( t < 1 ) {
					window.requestAnimationFrame( frame );
				} else {
					el.textContent = text;
				}
			};
			el.textContent = parts.map( ( p, k ) => ( targets[ k ] === null ? p : '0' ) ).join( '' );
			window.setTimeout( () => window.requestAnimationFrame( frame ), delay );
		};

		// Every section heading below the hero reveals word by word.
		document.querySelectorAll( 'main section:not(.hero) h2' ).forEach( ( h2 ) => {
			if ( ! h2.hasAttribute( 'data-reveal' ) ) {
				h2.setAttribute( 'data-reveal', 'words' );
			}
		} );
		document.querySelectorAll( '[data-reveal="words"]' ).forEach( splitWords );

		// Below the fold, on scroll: once each. Start lines as in Fynora (85 / 88 / 90 % of the screen).
		const lines = { words: '-15%', card: '-12%' };
		const observers = {};
		const observerFor = ( type ) => {
			const margin = lines[ type ] || '-10%';
			if ( ! observers[ margin ] ) {
				observers[ margin ] = new IntersectionObserver( ( entries, obs ) => {
					let n = 0;
					entries.forEach( ( entry ) => {
						if ( entry.isIntersecting ) {
							const fixed = entry.target.getAttribute( 'data-delay' );
							show( entry.target, fixed !== null ? parseFloat( fixed ) : Math.min( n++, 4 ) * 0.06 ); // Items entering together ripple slightly.
							entry.target.querySelectorAll( '[data-count]' ).forEach( countUp );
							obs.unobserve( entry.target );
						}
					} );
				}, { rootMargin: '0px 0px ' + margin + ' 0px' } );
			}
			return observers[ margin ];
		};
		// Groups (Coursilo style): the group is watched as one block (a card turned 90° has no width, so it
		// can't be watched itself); when it enters, its cards play in order, 0.1s apart, after the group.
		const groupObserver = 'IntersectionObserver' in window ? new IntersectionObserver( ( entries, obs ) => {
			entries.forEach( ( entry ) => {
				if ( ! entry.isIntersecting ) {
					return;
				}
				const group = entry.target;
				obs.unobserve( group );
				if ( group.hasAttribute( 'data-reveal' ) ) {
					show( group, 0 );
				}
				const base = parseFloat( group.getAttribute( 'data-reveal-group' ) ) || 0.1;
				group.querySelectorAll( '[data-reveal]' ).forEach( ( el, n ) => {
					const fixed = el.getAttribute( 'data-delay' );
					show( el, fixed !== null ? parseFloat( fixed ) : base + n * 0.1 );
					el.querySelectorAll( '[data-count]' ).forEach( countUp );
				} );
			} );
		}, { rootMargin: '0px 0px -10% 0px' } ) : null;
		document.querySelectorAll( '[data-reveal-group]' ).forEach( ( group ) => ( groupObserver ? groupObserver.observe( group ) : group.querySelectorAll( '[data-reveal]' ).forEach( ( el ) => el.classList.add( 'is-in' ) ) ) );

		document.querySelectorAll( '[data-reveal]' ).forEach( ( el ) => {
			if ( el.closest( '[data-reveal-group]' ) ) {
				return; // Played by its group.
			}
			if ( 'IntersectionObserver' in window ) {
				observerFor( el.getAttribute( 'data-reveal' ) ).observe( el );
			} else {
				el.classList.add( 'is-in' );
			}
		} );
	}
	/* 4. Rank finder ------------------------------------------------------------------ *
	 * The form is a plain GET to the result page. Here: the Rank | Marks switch (label, example, limits), and the
	 * box must be a number (commas and spaces allowed, cleaned before sending),
	 * and a `show_my_colleges` event goes to GA4 / Tag Manager if they are on the page.
	 */
	document.querySelectorAll( '[data-rank-finder]' ).forEach( ( form ) => {
		const input = form.querySelector( 'input[name="rank"]' );
		const error = form.querySelector( '.rf-field__error' );
		const field = form.querySelector( '[data-rank-field]' );
		const course = form.querySelector( '[name="course"]' );
		if ( ! input ) {
			return;
		}
		// NEET: rank or marks (the visitor picks; marks up to 720). JEE: rank only, so the switch is hidden.
		let marksOk = {};
		try {
			marksOk = JSON.parse( field ? field.getAttribute( 'data-marks' ) : '{}' ) || {};
		} catch ( e ) {}
		const examOf = ( c ) => ( 'jee-main' === c ? 'JEE Main' : ( 'jee-advanced' === c ? 'JEE Advanced' : ( 'mht-cet' === c ? 'MHT-CET' : 'NEET' ) ) );
		// MHT-CET: the switch reads Percentile | Merit no. (the “marks” box takes the percentile, up to 100).
		const byRankText = form.querySelector( '[data-by-rank]' );
		const byMarksText = form.querySelector( '[data-by-marks]' );
		const mode = () => ( form.querySelector( '[name="by"]:checked' ) || {} ).value || 'rank';
		const label = form.querySelector( '[data-rank-label]' );
		const switcher = form.querySelector( '[data-rank-by]' );
		const byRank = form.querySelector( '[name="by"][value="rank"]' );
		const sync = () => {
			const c = course ? course.value : 'mbbs-bds';
			const canMarks = Object.prototype.hasOwnProperty.call( marksOk, c );
			if ( switcher ) {
				switcher.hidden = ! canMarks;
			}
			if ( ! canMarks && byRank ) {
				byRank.checked = true;
			}
			const marks = 'marks' === mode();
			const cet = 'mht-cet' === c;
			if ( byRankText && byMarksText ) {
				byRankText.textContent = cet ? 'Merit no.' : 'Rank';
				byMarksText.textContent = cet ? 'Percentile' : 'Marks';
			}
			if ( label ) {
				label.textContent = examOf( c ) + ( cet ? ( marks ? ' percentile' : ' merit no.' ) : ( marks ? ' marks' : ' rank' ) );
			}
			input.placeholder = cet ? ( marks ? 'e.g. 96.5' : 'e.g. 23,000' ) : ( marks ? 'Out of 720, e.g. 610' : 'e.g. ' + ( /^jee/.test( c ) ? '12,500' : '45,000' ) );
			input.maxLength = marks ? ( cet ? 9 : 5 ) : 10;
			input.setAttribute( 'inputmode', marks ? 'decimal' : 'numeric' );
		};
		// Homepage: home state and budget are NEET only, so they hide (and don't send) while a JEE course is chosen.
		// SEBC, VJ and NT categories exist only in the Maharashtra state quota: shown for a Maharashtra home state.
		const grid = form.querySelector( '.rf-card__fields' );
		const homeState = form.querySelector( '[data-home-state]' );
		const catSel = form.querySelector( 'select[name="cat"]' );
		const syncFields = () => {
			const c = course ? course.value : '';
			const jee = /^(jee|mht)/.test( c ); // Engineering: no home state or budget.
			const cet = 'mht-cet' === c;
			form.querySelectorAll( '[data-neet-only]' ).forEach( ( box ) => {
				box.hidden = jee;
				box.querySelectorAll( 'select, input' ).forEach( ( el ) => ( el.disabled = jee ) );
			} );
			form.querySelectorAll( '[data-cet-only]' ).forEach( ( box ) => {
				box.hidden = ! cet;
				box.querySelectorAll( 'select, input' ).forEach( ( el ) => ( el.disabled = ! cet ) );
			} );
			if ( grid ) {
				grid.setAttribute( 'data-cols', String( grid.querySelectorAll( '.rf-field:not([hidden])' ).length ) );
			}
			if ( catSel ) {
				const mh = cet || ( ! jee && homeState && 'maharashtra' === homeState.value ); // SEBC, VJ, NT: Maharashtra.
				catSel.querySelectorAll( '[data-mh-only]' ).forEach( ( opt ) => {
					opt.hidden = ! mh;
					opt.disabled = ! mh;
				} );
				if ( catSel.selectedOptions[ 0 ] && catSel.selectedOptions[ 0 ].disabled ) {
					catSel.value = 'open';
				}
			}
		};
		const stateError = form.querySelector( '[id$="-state-error"]' );
		form.addEventListener( 'change', ( event ) => {
			if ( 'course' === event.target.name || 'state' === event.target.name ) {
				syncFields();
			}
			if ( 'state' === event.target.name && stateError ) {
				stateError.textContent = '';
				homeState.removeAttribute( 'aria-invalid' );
			}
		} );
		syncFields();
		if ( field ) {
			form.addEventListener( 'change', ( event ) => {
				if ( 'by' === event.target.name || 'course' === event.target.name ) {
					// MHT-CET: most families know the percentile first, so the switch starts there.
					if ( 'course' === event.target.name && 'mht-cet' === event.target.value ) {
						const byMarks = form.querySelector( '[name="by"][value="marks"]' );
						if ( byMarks ) {
							byMarks.checked = true;
						}
					}
					sync();
					if ( 'by' === event.target.name ) {
						input.focus();
					}
				}
			} );
			sync();
		}
		const clean = () => input.value.replace( /[\s,]/g, '' );
		const setError = ( msg ) => {
			input.setAttribute( 'aria-invalid', msg ? 'true' : 'false' );
			if ( error ) {
				error.textContent = msg;
			}
		};
		input.addEventListener( 'input', () => input.getAttribute( 'aria-invalid' ) === 'true' && setError( '' ) );
		form.addEventListener( 'submit', ( event ) => {
			const value = clean();
			const marks = 'marks' === mode();
			const c = course ? course.value : '';
			const cet = 'mht-cet' === c;
			const max = cet ? 100 : 720;
			let msg = '';
			if ( ! value ) {
				msg = cet ? ( marks ? 'Please enter your MHT-CET percentile.' : 'Please enter your merit number.' ) : ( marks ? 'Please enter your marks.' : 'Please enter your rank.' );
			} else if ( ! /^\d+(\.\d+)?$/.test( value ) || Number( value ) <= 0 ) {
				msg = 'Please enter numbers only.';
			} else if ( marks && Number( value ) > max ) {
				msg = cet ? 'A percentile goes up to 100. Is this your merit number? Switch to Merit no.' : examOf( c ) + ' marks go up to ' + max + '. Is this your rank? Switch to Rank.';
			} else if ( ! marks && value.includes( '.' ) ) {
				msg = cet ? 'A merit number is a whole number. If this is your percentile, switch to Percentile.' : 'A rank is a whole number. If this is your marks, switch to Marks.';
			}
			if ( msg ) {
				event.preventDefault();
				setError( msg );
				input.focus();
				return;
			}
			setError( '' );
			if ( homeState && ! homeState.disabled && ! homeState.value ) {
				event.preventDefault();
				homeState.setAttribute( 'aria-invalid', 'true' );
				if ( stateError ) {
					stateError.textContent = 'Please choose the state you did 10th and 12th in.';
				}
				homeState.focus();
				return;
			}
			input.value = value;
			const data = Object.fromEntries( new FormData( form ) );
			window.dataLayer = window.dataLayer || [];
			window.dataLayer.push( { event: 'show_my_colleges', ...data } );
			if ( typeof window.gtag === 'function' ) {
				window.gtag( 'event', 'show_my_colleges', data );
			}
		} );
	} );

	/* 5. Video pop-up --------------------------------------------------------------- *
	 * <button data-video="URL" data-video-title="…">. YouTube (watch, youtu.be, Shorts → tall player)
	 * plays from youtube-nocookie.com; .mp4 plays natively. Nothing loads until the click.
	 */
	const youtubeId = ( url ) => {
		const m = url.match( /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/ );
		return m ? m[ 1 ] : '';
	};
	document.addEventListener( 'click', ( event ) => {
		// The button itself, or anywhere on a picture marked [data-video-area] (the whole hero picture plays).
		const area = event.target.closest( '[data-video-area]' );
		const trigger = event.target.closest( '[data-video]' ) || ( area && ! event.target.closest( 'a, button' ) ? area.querySelector( '[data-video]' ) : null );
		if ( ! trigger ) {
			return;
		}
		event.preventDefault();
		const url = ( trigger.getAttribute( 'data-video' ) || '' ).trim();
		const title = trigger.getAttribute( 'data-video-title' ) || 'Video';
		const id = youtubeId( url );
		const tall = /shorts\//.test( url ) || trigger.hasAttribute( 'data-video-tall' );

		const modal = document.createElement( 'dialog' );
		modal.className = 'video-modal' + ( tall ? ' video-modal--tall' : '' );
		modal.setAttribute( 'aria-label', title );
		const frame = document.createElement( 'div' );
		frame.className = 'video-modal__frame';
		if ( id ) {
			const iframe = document.createElement( 'iframe' );
			iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
			iframe.title = title;
			iframe.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
			iframe.allowFullscreen = true;
			frame.appendChild( iframe );
		} else if ( /\.mp4(\?|$)/i.test( url ) ) {
			const video = document.createElement( 'video' );
			video.src = url;
			video.controls = true;
			video.autoplay = true;
			video.playsInline = true;
			frame.appendChild( video );
		} else {
			const empty = document.createElement( 'p' );
			empty.className = 'video-modal__empty';
			empty.textContent = 'The video will be added here soon.';
			frame.appendChild( empty );
		}
		const close = document.createElement( 'button' );
		close.type = 'button';
		close.className = 'video-modal__close';
		close.setAttribute( 'aria-label', 'Close video' );
		close.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
		modal.append( close, frame );
		document.body.appendChild( modal );
		modal.addEventListener( 'close', () => {
			modal.remove();
			trigger.focus();
		}, { once: true } );
		modal.addEventListener( 'click', ( e ) => e.target === modal && modal.close() );
		close.addEventListener( 'click', () => modal.close() );
		modal.showModal();
		close.focus();
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push( { event: 'video_play', video_title: title } );
	} );
	/* 5b. How ASMI works on phones and tablets: an accordion ---------------------------- *
	 * One step open at a time (the first by default); tapping an open step closes it. Large screens: all open. */
	document.querySelectorAll( '.how__list' ).forEach( ( list ) => {
		const steps = [ ...list.querySelectorAll( '.how-step' ) ];
		const mq = window.matchMedia( '(max-width: 1023px)' );
		const sync = () => steps.forEach( ( step ) => {
			const btn = step.querySelector( '[data-how-toggle]' );
			if ( mq.matches ) {
				btn.removeAttribute( 'tabindex' );
				btn.setAttribute( 'aria-expanded', step.classList.contains( 'is-open' ) ? 'true' : 'false' );
			} else {
				btn.setAttribute( 'tabindex', '-1' );
				btn.removeAttribute( 'aria-expanded' );
			}
		} );
		list.classList.add( 'is-acc' );
		list.addEventListener( 'click', ( event ) => {
			const btn = event.target.closest( '[data-how-toggle]' );
			if ( ! btn || ! mq.matches ) {
				return;
			}
			const step = btn.closest( '.how-step' );
			const open = ! step.classList.contains( 'is-open' );
			steps.forEach( ( s ) => s.classList.toggle( 'is-open', s === step && open ) );
			step.querySelectorAll( '.how-step__get' ).forEach( ( g ) => g.classList.add( 'is-in' ) );
			sync();
			const top = step.getBoundingClientRect().top;
			const head = parseFloat( getComputedStyle( document.documentElement ).getPropertyValue( '--header-h' ) ) || 88;
			if ( open && top < head ) {
				window.scrollTo( { top: window.scrollY + top - head - 12, behavior: 'smooth' } ); // Keep the opened step in view.
			}
		} );
		mq.addEventListener( 'change', sync );
		sync();
	} );

	/* 6. Worry wheel (Ridgen) ------------------------------------------------ *
	 * The section pins and the wheel turns with the scroll position, one notch per worry. Two layouts:
	 *  side  (≥1024px wide, ≥680px tall): circle's centre off the left edge, words read along its radius.
	 *        One mouse-wheel / trackpad gesture (or arrow / Page Down / space) moves exactly one worry, gliding
	 *        there in 0.18s; a long scroll keeps going (one more worry per 150px), its fading momentum is ignored; a new scroll during a glide is queued. Arriving from above or below lands
	 *        on the first or last worry; at the ends, scrolling on leaves the section.
	 *  stack (phones, portrait): circle's centre above the panel, words on an arc. Each swipe stops on the next
	 *        worry through CSS scroll snap (smooth with touch; a fast swipe may pass several); JS only draws the wheel.
	 * Either way, scrolling that stops between two worries settles on the nearest. The active word is not a
	 * link (no cursor label); clicking another word goes to it. The rings follow the wheel's centre.
	 */
	document.querySelectorAll( '[data-wheel]' ).forEach( ( section ) => {
		const pin = section.querySelector( '.wheel__pin' );
		const panel = section.querySelector( '.wheel__panel' );
		const dial = section.querySelector( '.wheel__dial' );
		const items = [ ...section.querySelectorAll( '[data-wheel-item]' ) ];
		const words = items.map( ( li ) => li.querySelector( '.wheel__word' ) );
		const cursorLabel = words[ 0 ] ? words[ 0 ].getAttribute( 'data-cursor' ) : '';
		const sideMq = window.matchMedia( '(min-width: 1024px) and (min-height: 680px)' );
		const n = items.length;
		const GLIDE = 180; // ms per worry (side): fast, so six worries pass quickly.
		const MORE = 150; // px of continued scrolling (same gesture, not momentum) that moves one more worry.
		let mode = '';
		let p = 0; // Drawn position, in worries (0 … n-1).
		let active = -1;
		let raf = 0;
		let last = 0;
		let geo = null;
		let gliding = false;
		let glideStart = 0;
		let queued = 0; // -1 / 1: a step asked for during a glide.
		let idle = 0;
		let touching = false;
		let prev = null;

		const travel = () => Math.max( 1, section.offsetHeight - pin.offsetHeight );
		const at = () => Math.min( 1, Math.max( 0, -section.getBoundingClientRect().top / travel() ) ) * ( n - 1 ); // Scroll position, in worries.
		const pinned = () => {
			const r = section.getBoundingClientRect();
			return r.top <= 1 && r.bottom >= pin.offsetHeight - 1;
		};
		const yOf = ( k ) => section.getBoundingClientRect().top + window.scrollY + ( k / ( n - 1 ) ) * travel();

		const measure = () => {
			const w = panel.clientWidth;
			if ( 'side' === mode ) {
				const cs = getComputedStyle( panel );
				const top = parseFloat( cs.paddingTop );
				const r = Math.min( Math.max( w * 0.34, 320 ), 500 );
				geo = { r, notch: 17, cx: w * 0.25 - r, cy: top + ( panel.clientHeight - top - parseFloat( cs.paddingBottom ) ) / 2 };
			} else {
				const r = w * 0.95; // A wide, gentle arc; the next words peek in at the sides.
				geo = { r, notch: 27, cx: w / 2, cy: dial.offsetTop + dial.offsetHeight / 2 - r };
			}
			panel.style.setProperty( '--cx', geo.cx + 'px' );
			panel.style.setProperty( '--cy', geo.cy + 'px' );
			panel.style.setProperty( '--r', geo.r + 'px' );
		};
		const setActive = ( i ) => {
			if ( i === active ) {
				return;
			}
			active = i;
			items.forEach( ( li, k ) => {
				li.classList.toggle( 'is-active', k === i );
				li.classList.toggle( 'is-past', k < i );
				words[ k ].setAttribute( 'aria-current', k === i ? 'step' : 'false' );
				if ( k === i ) {
					words[ k ].removeAttribute( 'data-cursor' ); // Already showing: no “See answer”.
				} else if ( cursorLabel ) {
					words[ k ].setAttribute( 'data-cursor', cursorLabel );
				}
			} );
		};
		const render = () => {
			words.forEach( ( el, i ) => {
				const d = i - p;
				const near = Math.max( 0, 1 - Math.abs( d ) ); // 1 on the active word, 0 a notch away.
				const place = 'side' === mode
					? `rotate(${ d * geo.notch }deg) translate(${ geo.r }px, 0)` // Along the radius, to the right.
					: `rotate(${ -d * geo.notch }deg) translate(0, ${ geo.r }px)`; // Below the centre, next word to the right.
				el.style.transform = `translate(${ geo.cx }px, ${ geo.cy }px) ${ place } scale(${ 0.8 + 0.2 * near }) translate(-50%, -50%)`;
				const edge = Math.min( 1, Math.max( 0, 3.2 - Math.abs( d ) ) ); // Words three notches away fade out (no hard cut at the panel edge).
				el.style.opacity = ( ( ( 'side' === mode ? 0.32 : 0.4 ) + ( 'side' === mode ? 0.68 : 0.6 ) * near ) * edge ).toFixed( 3 );
			} );
			setActive( Math.min( n - 1, Math.max( 0, Math.round( p ) ) ) );
		};
		// The drawn position eases toward the scroll position.
		const tick = ( now ) => {
			const target = at();
			const dt = last ? Math.min( 64, now - last ) : 16;
			last = now;
			p += ( target - p ) * ( 1 - Math.exp( -dt / 45 ) );
			if ( Math.abs( target - p ) < 0.0005 ) {
				p = target;
			}
			render();
			raf = p === target ? 0 : window.requestAnimationFrame( tick );
			if ( ! raf ) {
				last = 0;
			}
		};
		const draw = () => {
			if ( reduced.matches ) {
				p = at();
				render();
			} else if ( ! raf ) {
				raf = window.requestAnimationFrame( tick );
			}
		};

		// Go to worry k. Phones: native smooth scroll (scroll snap would fight a frame-by-frame glide).
		const go = ( k ) => {
			k = Math.min( n - 1, Math.max( 0, k ) );
			const from = window.scrollY;
			const to = yOf( k );
			if ( 'stack' === mode ) {
				window.scrollTo( { top: to, behavior: reduced.matches ? 'auto' : 'smooth' } );
				return;
			}
			if ( reduced.matches || Math.abs( to - from ) < 2 ) {
				window.scrollTo( { top: to, behavior: 'instant' } );
				return;
			}
			gliding = true;
			glideStart = performance.now();
			const step = ( now ) => {
				const t = Math.min( 1, ( now - glideStart ) / GLIDE );
				const e = 1 - Math.pow( 1 - t, 3 ); // easeOutCubic: moves at once, settles softly.
				window.scrollTo( { top: from + ( to - from ) * e, behavior: 'instant' } );
				if ( t < 1 ) {
					window.requestAnimationFrame( step );
					return;
				}
				gliding = false;
				if ( queued ) { // A scroll that came during the glide: go on to the next worry.
					const dir = queued;
					queued = 0;
					const x = at();
					if ( ( dir > 0 && x < n - 1.01 ) || ( dir < 0 && x > 0.01 ) ) {
						go( Math.round( x ) + dir );
					}
				}
			};
			window.requestAnimationFrame( step );
		};

		// Wheel / trackpad: one step per gesture. A new gesture = a pause (>160ms), a change of direction, or a
		// scroll that gets stronger (momentum only ever fades, so a fresh swipe during a fading flick is spotted).
		let wheelAt = 0;
		let wheelAbs = 0;
		let wheelDir = 0;
		let peak = 0; // Strongest delta of the current gesture.
		let gestureAt = 0;
		let used = false; // Has the current gesture already moved a step?
		let acc = 0; // Scrolling since this gesture's last step.
		window.addEventListener( 'wheel', ( event ) => {
			if ( 'side' !== mode || n < 2 || ! event.deltaY || event.ctrlKey ) {
				return;
			}
			const now = performance.now();
			const abs = Math.abs( event.deltaY );
			const dir = Math.sign( event.deltaY );
			const fading = now - gestureAt > 250 && wheelAbs < peak * 0.6; // Past its peak: only momentum left.
			const fresh = now - wheelAt > 120 || dir !== wheelDir || ( fading && abs > wheelAbs * 1.5 && abs > 6 );
			wheelAt = now;
			wheelAbs = abs;
			wheelDir = dir;
			if ( fresh ) {
				used = false;
				peak = 0;
				acc = 0;
				gestureAt = now;
			}
			peak = Math.max( peak, abs );
			if ( ! pinned() && ! gliding ) {
				return;
			}
			const x = at();
			// At the ends, a fresh gesture leaves the section (the tail of the last step's gesture doesn't).
			if ( ! gliding && ! used && ( ( dir > 0 && x >= n - 1.01 ) || ( dir < 0 && x <= 0.01 ) ) ) {
				return;
			}
			event.preventDefault();
			if ( used ) {
				// A long, deliberate scroll keeps going: every MORE px moves one more worry (momentum tails don't count).
				acc += fading ? 0 : abs;
				if ( acc < MORE || ( gliding && now - glideStart < GLIDE * 0.6 ) ) {
					return;
				}
			}
			acc = 0;
			used = true;
			if ( gliding ) {
				if ( now - glideStart > GLIDE * 0.15 ) {
					queued = dir; // Chain it right after this glide.
				} else {
					used = false; // Too early to tell: count it once the glide is further along.
				}
				return;
			}
			go( dir > 0 ? Math.floor( x + 0.01 ) + 1 : Math.ceil( x - 0.01 ) - 1 );
		}, { passive: false } );

		window.addEventListener( 'keydown', ( event ) => {
			if ( 'side' !== mode || ! pinned() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest( 'input, select, textarea, [contenteditable]' ) ) {
				return;
			}
			const down = [ 'ArrowDown', 'PageDown' ].includes( event.key ) || ( ' ' === event.key && ! event.shiftKey );
			const up = [ 'ArrowUp', 'PageUp' ].includes( event.key ) || ( ' ' === event.key && event.shiftKey );
			if ( ( ! down && ! up ) || ( ' ' === event.key && event.target.closest( 'button, a' ) ) ) {
				return;
			}
			const x = at();
			if ( ( down && x >= n - 1.01 ) || ( up && x <= 0.01 ) ) {
				return; // Leave the section.
			}
			event.preventDefault();
			if ( ! gliding ) {
				go( down ? Math.floor( x + 0.01 ) + 1 : Math.ceil( x - 0.01 ) - 1 );
			}
		} );

		window.addEventListener( 'touchstart', () => {
			touching = true;
		}, { passive: true } );
		window.addEventListener( 'touchend', () => {
			touching = false;
		}, { passive: true } );

		window.addEventListener( 'scroll', () => {
			if ( ! mode ) {
				return;
			}
			draw();
			if ( document.documentElement.classList.contains( 'is-jumping' ) ) { // “Back to top” passing through: don't catch it.
				prev = null;
				return;
			}
			const r = section.getBoundingClientRect();
			// Side: arriving from above lands on the first worry; from below, on the last.
			if ( 'side' === mode && prev && ! gliding ) {
				if ( prev.top > 1 && r.top <= 1 && r.bottom > pin.offsetHeight ) {
					go( 0 );
				} else if ( prev.bottom < pin.offsetHeight - 1 && r.bottom >= pin.offsetHeight - 1 && r.top < 0 ) {
					go( n - 1 );
				}
			}
			prev = { top: r.top, bottom: r.bottom };
			// Stopped between two worries (scrollbar, touch): settle on the nearest.
			window.clearTimeout( idle );
			idle = window.setTimeout( () => {
				const x = at();
				if ( ! gliding && ! touching && pinned() && Math.abs( x - Math.round( x ) ) * ( travel() / ( n - 1 ) ) > 2 ) {
					go( Math.round( x ) );
				}
			}, 'stack' === mode ? 260 : 160 );
		}, { passive: true } );

		const reset = () => {
			// Phones and tablets: no pinned wheel (it held the page on iPhone and looked like the end of the site);
			// the worries are swipe cards instead (6b below). The wheel is for large screens only.
			const next = n < 2 || ! document.documentElement.classList.contains( 'js' ) ? '' : ( sideMq.matches && 'side' ) || '';
			mode = next;
			section.classList.toggle( 'is-wheel', !! mode );
			section.classList.toggle( 'is-side', 'side' === mode );
			section.classList.toggle( 'is-stack', 'stack' === mode );
			if ( mode ) {
				measure();
				p = at();
				render();
			} else {
				words.forEach( ( el ) => el.removeAttribute( 'style' ) );
			}
		};
		window.addEventListener( 'resize', reset );
		sideMq.addEventListener( 'change', reset );

		section.addEventListener( 'click', ( event ) => {
			const btn = event.target.closest( '[data-wheel-go]' );
			if ( btn && mode ) {
				go( parseInt( btn.getAttribute( 'data-wheel-go' ), 10 ) );
			}
		} );

		setActive( 0 );
		reset();
	} );

	/* 6b. Worries on phones and tablets: swipe cards ---------------------------------- *
	 * The list scrolls sideways (CSS scroll snap, one card per stop) while the page scrolls normally. Dots under the
	 * cards show where you are and jump to a card. */
	document.querySelectorAll( '[data-wheel]' ).forEach( ( section ) => {
		const list = section.querySelector( '.wheel__list' );
		const cards = [ ...list.querySelectorAll( '[data-wheel-item]' ) ];
		if ( cards.length < 2 ) {
			return;
		}
		const dots = document.createElement( 'div' );
		dots.className = 'wheel__dots';
		dots.setAttribute( 'role', 'group' );
		dots.setAttribute( 'aria-label', 'Worries' );
		cards.forEach( ( card, k ) => {
			const dot = document.createElement( 'button' );
			dot.type = 'button';
			dot.setAttribute( 'aria-label', 'Worry ' + ( k + 1 ) + ' of ' + cards.length );
			dot.addEventListener( 'click', () => list.scrollTo( { left: card.offsetLeft - cards[ 0 ].offsetLeft, behavior: 'smooth' } ) );
			dots.appendChild( dot );
		} );
		list.after( dots );
		// "1 / 6" to the right of the heading (phones and tablets only, through CSS).
		const pager = document.createElement( 'p' );
		pager.className = 'wheel__pager';
		pager.setAttribute( 'aria-hidden', 'true' );
		pager.innerHTML = '<b>1</b> <span>/ ' + cards.length + '</span>';
		const pagerNow = pager.querySelector( 'b' );
		section.querySelector( '.wheel__title' ).after( pager );
		section.classList.add( 'has-pager' );
		let current = -1;
		const mark = () => {
			const step = cards[ 1 ].offsetLeft - cards[ 0 ].offsetLeft || 1;
			const k = Math.min( cards.length - 1, Math.max( 0, Math.round( list.scrollLeft / step ) ) );
			if ( k !== current ) {
				current = k;
				[ ...dots.children ].forEach( ( d, i ) => d.setAttribute( 'aria-current', i === k ? 'true' : 'false' ) );
				pagerNow.textContent = k + 1;
			}
		};
		let tick = 0;
		list.addEventListener( 'scroll', () => {
			if ( ! tick ) {
				tick = window.requestAnimationFrame( () => {
					tick = 0;
					mark();
				} );
			}
		}, { passive: true } );
		mark();
	} );

	/* 7. Custom cursor (Halide) -------------------------------------------------------- *
	 * A teal dot trails the pointer (≈0.25s glide). Over [data-cursor="Label"] it grows into a disc
	 * showing the label; over [data-cursor-dark] areas it turns leaf green. Only for a fine pointer that
	 * can hover (mouse, trackpad) and when motion is allowed; the normal arrow stays visible.
	 */
	const finePointer = window.matchMedia( '(hover: hover) and (pointer: fine)' );
	if ( finePointer.matches && ! reduced.matches && document.querySelector( '[data-cursor]' ) ) {
		const cursor = document.createElement( 'div' );
		cursor.className = 'cursor';
		cursor.setAttribute( 'aria-hidden', 'true' );
		cursor.innerHTML = '<div class="cursor__disc"><span class="cursor__label"></span></div>';
		document.body.appendChild( cursor );
		const label = cursor.querySelector( '.cursor__label' );

		let x = window.innerWidth / 2;
		let y = window.innerHeight / 2;
		let tx = x;
		let ty = y;
		let last = 0;
		let running = false;
		const frame = ( now ) => {
			const dt = last ? Math.min( 64, now - last ) : 16;
			last = now;
			const k = 1 - Math.exp( -dt / 70 ); // ≈ Halide's quickTo 0.25s, power3.
			x += ( tx - x ) * k;
			y += ( ty - y ) * k;
			cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
			if ( Math.abs( tx - x ) > 0.1 || Math.abs( ty - y ) > 0.1 ) {
				window.requestAnimationFrame( frame );
			} else {
				running = false;
				last = 0;
			}
		};
		window.addEventListener( 'pointermove', ( event ) => {
			if ( event.pointerType !== 'mouse' ) {
				return;
			}
			tx = event.clientX;
			ty = event.clientY;
			if ( ! cursor.classList.contains( 'is-visible' ) ) {
				x = tx;
				y = ty;
				cursor.classList.add( 'is-visible' );
			}
			if ( ! running ) {
				running = true;
				window.requestAnimationFrame( frame );
			}
		}, { passive: true } );
		document.addEventListener( 'pointerover', ( event ) => {
			const target = event.target.closest ? event.target : null;
			const hit = target && target.closest( '[data-cursor]' );
			if ( hit ) {
				label.textContent = hit.getAttribute( 'data-cursor' );
			}
			cursor.classList.toggle( 'is-active', !! hit );
			cursor.classList.toggle( 'is-dark', !! ( target && target.closest( '[data-cursor-dark]' ) ) );
		} );
		document.documentElement.addEventListener( 'pointerleave', () => cursor.classList.remove( 'is-visible' ) );
	}
	/* 9. FAQs: smooth open / close for <details> ----------------------------------------- *
	 * Native <details> works on its own; this animates the answer's height (Web Animations API). Opening one closes
	 * the others, so the list stays short. Reduced motion: native, instant.
	 */
	document.querySelectorAll( '[data-faq]' ).forEach( ( item ) => {
		const summary = item.querySelector( 'summary' );
		const answer = item.querySelector( '.faq-item__a' );
		if ( ! summary || ! answer || ! answer.animate ) {
			return;
		}
		let anim = null;
		const run = ( from, to, done ) => {
			if ( anim ) {
				anim.cancel();
			}
			anim = answer.animate( { height: [ from + 'px', to + 'px' ] }, { duration: reduced.matches ? 0 : 380, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' } );
			anim.onfinish = () => {
				anim = null;
				done();
			};
		};
		const close = () => {
			if ( ! item.open ) {
				return;
			}
			run( answer.offsetHeight, 0, () => {
				item.open = false;
			} );
		};
		item.faqClose = close;
		summary.addEventListener( 'click', ( event ) => {
			event.preventDefault();
			if ( item.open ) {
				close();
				return;
			}
			document.querySelectorAll( '[data-faq][open]' ).forEach( ( other ) => other !== item && other.faqClose && other.faqClose() );
			item.open = true;
			run( 0, answer.offsetHeight, () => {} );
		} );
	} );

	/* 10. Engineering hero: “What matters most to you?” chips ---------------------------- *
	 * One choice at a time (like radio buttons). It is kept for the visit and pre-ticks the same question in the
	 * booking form (shown there for JEE / MHT-CET), so it reaches the counsellor with the request.
	 */
	const chipsBox = document.querySelector( '[data-priority]' );
	if ( chipsBox ) {
		const chips = [ ...chipsBox.querySelectorAll( '[data-priority-chip]' ) ];
		const pick = ( value ) => {
			chips.forEach( ( c ) => c.setAttribute( 'aria-pressed', c.getAttribute( 'data-priority-chip' ) === value ? 'true' : 'false' ) );
			document.querySelectorAll( '[data-book-priority] input' ).forEach( ( i ) => ( i.checked = i.value === value ) );
			try {
				window.sessionStorage.setItem( 'asmiPriority', value );
			} catch ( e ) {}
		};
		chips.forEach( ( chip ) => chip.addEventListener( 'click', () => {
			const value = chip.getAttribute( 'data-priority-chip' );
			pick( 'true' === chip.getAttribute( 'aria-pressed' ) ? '' : value );
			if ( window.dataLayer && value ) {
				window.dataLayer.push( { event: 'priority_choice', priority: value } );
			}
		} ) );
		try {
			const saved = window.sessionStorage.getItem( 'asmiPriority' );
			if ( saved && chips.some( ( c ) => c.getAttribute( 'data-priority-chip' ) === saved ) ) {
				pick( saved );
			}
		} catch ( e ) {}
	}

	/* 11. “Book free session” pop-up ------------------------------------------------ *
	 * Every link to #book-session (or [data-book]) opens the form instead of jumping. Sends with fetch to
	 * admin-ajax.php and shows the thank-you inside the pop-up. Without JS the link jumps and the form posts.
	 */
	const book = document.querySelector( '[data-book-modal]' );
	const inline = !! ( book && book.hasAttribute( 'data-book-inline' ) ); // On the page itself (Book free session, an event).
	if ( book && ( inline || typeof book.showModal === 'function' ) ) {
		const form = book.querySelector( '[data-book-form]' );
		const done = book.querySelector( '[data-book-done]' );
		const status = book.querySelector( '[data-book-status]' );
		const submit = form.querySelector( '[type="submit"]' );
		const push = ( data ) => {
			window.dataLayer = window.dataLayer || [];
			window.dataLayer.push( data );
		};
		const clearErrors = () => {
			status.textContent = '';
			form.querySelectorAll( '[data-error]' ).forEach( ( el ) => ( el.textContent = '' ) );
			form.querySelectorAll( '[aria-invalid]' ).forEach( ( el ) => el.removeAttribute( 'aria-invalid' ) );
		};
		const showErrors = ( errors ) => {
			let first = null;
			Object.keys( errors ).forEach( ( key ) => {
				const slot = form.querySelector( '[data-error="' + key + '"]' );
				const field = form.querySelector( '[name="' + key + '"]' );
				if ( slot ) {
					slot.textContent = errors[ key ];
				}
				if ( field ) {
					field.setAttribute( 'aria-invalid', 'true' );
					first = first || field;
				}
			} );
			if ( first ) {
				first.focus();
			}
		};
		const topic = form.querySelector( '[data-book-topic]' );
		const chips = Array.from( form.querySelectorAll( '[data-group]' ) );
		// Opened from the Medical or Engineering part: only that stream's choices. Anywhere else: all of them.
		const setGroup = ( group ) => {
			chips.forEach( ( chip ) => {
				const show = ! group || chip.getAttribute( 'data-group' ) === group;
				chip.hidden = ! show;
				if ( ! show ) {
					chip.querySelector( 'input' ).checked = false;
				}
			} );
			const visible = chips.filter( ( c ) => ! c.hidden );
			if ( group && ! visible.some( ( c ) => c.querySelector( 'input' ).checked ) ) {
				visible[ 0 ].querySelector( 'input' ).checked = true;
			}
		};
		const prioBox = form.querySelector( '[data-book-priority]' );
		const syncPriority = () => {
			if ( ! prioBox ) {
				return;
			}
			const exam = form.querySelector( '[name="exam"]:checked' );
			prioBox.hidden = ! exam || ! /^(jee|mht-cet)$/.test( exam.value );
			if ( prioBox.hidden ) {
				prioBox.querySelectorAll( 'input' ).forEach( ( i ) => ( i.checked = false ) );
			} else if ( ! prioBox.querySelector( 'input:checked' ) ) {
				let saved = '';
				try {
					saved = window.sessionStorage.getItem( 'asmiPriority' ) || '';
				} catch ( e ) {}
				prioBox.querySelectorAll( 'input' ).forEach( ( i ) => ( i.checked = i.value === saved ) );
			}
		};
		form.addEventListener( 'change', ( event ) => event.target.name === 'exam' && syncPriority() );
		const groupOf = ( exam ) => ( /^neet/.test( exam || '' ) ? 'medical' : ( /^(jee|mht-cet)$/.test( exam || '' ) ? 'engineering' : '' ) );
		const open = ( place, exam, topicText, group ) => {
			document.querySelectorAll( 'dialog[open]' ).forEach( ( d ) => d !== book && d.close() );
			const fixed = form.querySelector( '[data-book-fixed]' );
			topicText = topicText || ( fixed ? fixed.getAttribute( 'data-book-fixed' ) : '' );
			if ( ! done.hidden ) {
				done.hidden = true;
				form.hidden = false;
				form.reset();
			}
			setGroup( group || groupOf( exam ) );
			if ( exam ) {
				const radio = form.querySelector( '[name="exam"][value="' + exam + '"]' );
				if ( radio ) {
					radio.checked = true;
				}
			}
			syncPriority();
			topic.hidden = ! topicText;
			topic.querySelector( 'span' ).textContent = topicText ? 'Booking: ' + topicText : '';
			form.querySelector( '[data-book-topic-input]' ).value = topicText || '';
			book.classList.remove( 'is-done' );
			form.querySelector( '[data-book-time]' ).value = Math.floor( Date.now() / 1000 );
			form.querySelector( '[data-book-page]' ).value = window.location.href.split( '#' )[ 0 ];
			if ( inline ) {
				book.scrollIntoView( { behavior: 'smooth', block: 'start' } );
			} else if ( ! book.open ) {
				book.showModal();
			}
			const nameField = form.querySelector( '[name="name"]' );
			window.setTimeout( () => nameField.focus( { preventScroll: true } ), 60 );
			push( { event: 'book_open', book_place: place || '' } );
		};
		document.addEventListener( 'click', ( event ) => {
			const link = event.target.closest( 'a[href$="#book-session"], [data-book]' );
			if ( ! link || event.metaKey || event.ctrlKey || event.shiftKey ) {
				return;
			}
			event.preventDefault();
			const zone = link.closest( '[data-book-group]' );
			open( link.getAttribute( 'data-track-place' ), link.getAttribute( 'data-book' ), link.getAttribute( 'data-book-topic' ), zone ? zone.getAttribute( 'data-book-group' ) : '' );
		} );
		book.addEventListener( 'click', ( event ) => {
			if ( inline && event.target.closest( '[data-book-close]' ) ) {
				open( 'inline-again', '', '', '' ); // “Send another request”: the form again.
			} else if ( ! inline && ( event.target === book || event.target.closest( '[data-book-close]' ) ) ) {
				book.close();
			}
		} );
		// Phone: digits only (an optional +91 / 0 in front is dropped).
		const phone = form.querySelector( '[name="phone"]' );
		phone.addEventListener( 'input', () => {
			const digits = phone.value.replace( /\D/g, '' ).replace( /^(91|0)(?=\d{10})/, '' ).slice( 0, 10 );
			phone.value = digits.length > 5 ? digits.slice( 0, 5 ) + ' ' + digits.slice( 5 ) : digits;
		} );
		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			clearErrors();
			const errors = {};
			if ( form.elements.name.value.trim().length < 2 ) {
				errors.name = 'Please enter your name.';
			}
			if ( ! /^[6-9]\d{9}$/.test( phone.value.replace( /\D/g, '' ) ) ) {
				errors.phone = 'Please enter a 10-digit mobile number.';
			}
			if ( ! form.querySelector( '[name="exam"]:checked' ) ) {
				errors.exam = 'Please choose an exam.';
			}
			if ( Object.keys( errors ).length ) {
				showErrors( errors );
				return;
			}
			submit.disabled = true;
			fetch( form.getAttribute( 'data-ajax' ), { method: 'POST', body: new FormData( form ), credentials: 'same-origin' } )
				.then( ( r ) => r.json() )
				.then( ( res ) => {
					if ( res && res.ok ) {
						book.querySelector( '[data-book-message]' ).textContent = res.message;
						if ( res.first ) {
							done.querySelector( '[data-book-hello]' ).textContent = 'Thank you, ' + res.first + '. Your request is in.';
						}
						if ( res.ref ) {
							done.querySelector( '[data-book-ref]' ).textContent = res.ref;
							done.querySelector( '[data-book-ref-row]' ).hidden = false;
						}
						const city = form.elements.city;
						done.querySelector( '[data-sum="exam"]' ).textContent = res.exam || '';
						done.querySelector( '[data-sum="phone"]' ).textContent = res.phone || '';
						done.querySelector( '[data-sum="city"]' ).textContent = city.options[ city.selectedIndex ].text;
						done.querySelector( '[data-sum="priority"]' ).textContent = res.priority || '';
						done.querySelector( '[data-sum-row="priority"]' ).hidden = ! res.priority;
						done.querySelector( '[data-book-summary]' ).hidden = false;
						form.hidden = true;
						done.hidden = false;
						book.classList.add( 'is-done' );
						book.scrollTop = 0;
						done.querySelector( 'h3' ).focus( { preventScroll: inline } );
						if ( inline ) {
							book.scrollIntoView( { behavior: 'smooth', block: 'start' } );
						}
						push( { event: 'generate_lead', form: 'book_session', exam: form.querySelector( '[name="exam"]:checked' ).value } );
					} else {
						status.textContent = ( res && res.message ) || 'Something went wrong.';
						showErrors( ( res && res.errors ) || {} );
					}
				} )
				.catch( () => {
					status.textContent = 'Could not send. Please check your connection, or call / WhatsApp us.';
				} )
				.finally( () => {
					submit.disabled = false;
				} );
		} );
		// Came back from the no-JS form.
		if ( book.hasAttribute( 'data-open-on-load' ) ) {
			if ( inline ) {
				book.scrollIntoView();
			} else {
				book.showModal();
			}
			if ( /[?&]booked=0/.test( window.location.search ) ) {
				status.textContent = 'Please check your name, mobile number and exam, then send again.';
			}
		}
	}

	/* 12. “Latest updates” drawer ------------------------------------------------- *
	 * The right-edge tab opens a panel that slides in from the right; Esc, the close button, the backdrop or a
	 * link inside slide it back out.
	 */
	const drawer = document.querySelector( '[data-updates]' );
	const drawerTab = document.querySelector( '[data-updates-open]' );
	if ( drawer && drawerTab && typeof drawer.showModal === 'function' ) {
		const shut = () => {
			if ( ! drawer.open || drawer.classList.contains( 'is-closing' ) ) {
				return;
			}
			drawerTab.setAttribute( 'aria-expanded', 'false' );
			if ( reduced.matches ) {
				drawer.close();
				return;
			}
			drawer.classList.add( 'is-closing' );
			drawer.addEventListener( 'animationend', () => {
				drawer.classList.remove( 'is-closing' );
				drawer.close();
			}, { once: true } );
		};
		drawerTab.addEventListener( 'click', () => {
			drawer.showModal();
			drawerTab.setAttribute( 'aria-expanded', 'true' );
			window.dataLayer = window.dataLayer || [];
			window.dataLayer.push( { event: 'updates_open' } );
		} );
		drawer.addEventListener( 'cancel', ( event ) => {
			event.preventDefault();
			shut();
		} );
		drawer.addEventListener( 'close', () => drawerTab.setAttribute( 'aria-expanded', 'false' ) );
		drawer.addEventListener( 'click', ( event ) => {
			if ( event.target === drawer || event.target.closest( '[data-updates-close]' ) ) {
				shut();
			} else if ( event.target.closest( '[data-updates-close-link]' ) ) {
				drawer.close();
			}
		} );
	}



	/* 13. Back to top ------------------------------------------------------------ *
	 * Shows after one screen of scrolling; the ring fills and the % inside (under a small up arrow) counts how far
	 * down the page you are. Click: smooth scroll to the top and focus
	 * the page start, so keyboard users land there too.
	 */
	const toTop = document.querySelector( '[data-to-top]' );
	if ( toTop ) {
		let ticking = false;
		const pct = toTop.querySelector( '[data-to-top-pct]' ); // How far down the page, in %.
		const update = () => {
			ticking = false;
			const max = document.documentElement.scrollHeight - window.innerHeight;
			toTop.classList.toggle( 'is-on', window.scrollY > window.innerHeight * 0.8 );
			const read = max > 0 ? Math.min( 1, Math.max( 0, window.scrollY / max ) ) : 0;
			toTop.style.setProperty( '--read', read.toFixed( 3 ) );
			if ( pct ) pct.textContent = Math.round( read * 100 ) + '%';
		};
		window.addEventListener( 'scroll', () => {
			if ( ! ticking ) {
				ticking = true;
				window.requestAnimationFrame( update );
			}
		}, { passive: true } );
		update();
		// While it glides up, sections that hold the scroll (the worry wheel, scroll snap) let it pass:
		// html.is-jumping, cleared at the top, on the visitor's own wheel / touch, or after 4 s.
		const root = document.documentElement;
		const done = () => root.classList.remove( 'is-jumping' );
		const watch = () => {
			if ( window.scrollY <= 2 ) {
				done();
				window.removeEventListener( 'scroll', watch );
			}
		};
		toTop.addEventListener( 'click', () => {
			root.classList.add( 'is-jumping' );
			window.addEventListener( 'scroll', watch, { passive: true } );
			[ 'wheel', 'touchstart', 'keydown' ].forEach( ( type ) => window.addEventListener( type, done, { once: true, passive: true } ) );
			window.setTimeout( done, 4000 );
			window.scrollTo( { top: 0, behavior: reduced.matches ? 'auto' : 'smooth' } );
			const skip = document.querySelector( '#main' );
			if ( skip ) {
				skip.focus( { preventScroll: true } );
			}
		} );
	}

	/* 14. Packages: Medical / Engineering switch ------------------------------------- *
	 * Swaps each plan's price (data-price-medical / data-price-engineering) and keeps ?stream= in the address,
	 * so a shared link opens on the same tab. Booking buttons follow the stream too.
	 */
	document.querySelectorAll( '[data-plans]' ).forEach( ( box ) => {
		const btns = [ ...box.querySelectorAll( '[data-stream-btn]' ) ];
		const set = ( stream ) => {
			box.setAttribute( 'data-stream', stream );
			btns.forEach( ( b ) => b.setAttribute( 'aria-pressed', b.getAttribute( 'data-stream-btn' ) === stream ? 'true' : 'false' ) );
			box.querySelectorAll( '[data-price-medical]' ).forEach( ( el ) => {
				el.textContent = el.getAttribute( 'data-price-' + stream ) || el.textContent;
			} );
			box.querySelectorAll( '[data-book]' ).forEach( ( el ) => el.setAttribute( 'data-book', 'engineering' === stream ? 'jee' : 'neet-ug' ) );
			const url = new URL( window.location.href );
			url.searchParams.set( 'stream', stream );
			window.history.replaceState( null, '', url );
		};
		btns.forEach( ( b ) => b.addEventListener( 'click', () => set( b.getAttribute( 'data-stream-btn' ) ) ) );
	} );

	/* 15. Rank result: ASMI app sign-up card --------------------------------------- *
	 * The two plan cards set the button label (data-label). “Unlock” buttons elsewhere on the page
	 * ([data-signup-plan]) choose the plan, glide to the card and put the cursor in the name field. Sends like the
	 * booking form (admin-ajax.php, action asmi_book, plus plan) and shows the thank-you in the card.
	 */
	const signup = document.querySelector( '[data-signup]' );
	if ( signup ) {
		const form = signup.querySelector( '[data-signup-form]' );
		const done = signup.querySelector( '[data-signup-done]' );
		const status = signup.querySelector( '[data-signup-status]' );
		const submit = form.querySelector( '[type="submit"]' );
		const phone = form.elements.phone;
		const label = () => {
			const on = form.querySelector( '[name="plan"]:checked' );
			const text = on ? on.getAttribute( 'data-label' ) : '';
			submit.querySelectorAll( '.roll__a, .roll__b' ).forEach( ( el ) => ( el.textContent = text ) );
		};
		form.querySelectorAll( '[name="plan"]' ).forEach( ( r ) => r.addEventListener( 'change', label ) );
		label();
		form.querySelector( '[data-book-time]' ).value = Math.floor( Date.now() / 1000 );
		phone.addEventListener( 'input', () => {
			const digits = phone.value.replace( /\D/g, '' ).replace( /^(91|0)(?=\d{10})/, '' ).slice( 0, 10 );
			phone.value = digits.length > 5 ? digits.slice( 0, 5 ) + ' ' + digits.slice( 5 ) : digits;
		} );
		document.addEventListener( 'click', ( event ) => {
			const link = event.target.closest( '[data-signup-plan]' );
			if ( ! link ) {
				return;
			}
			event.preventDefault();
			const radio = form.querySelector( '[name="plan"][value="' + link.getAttribute( 'data-signup-plan' ) + '"]' );
			if ( radio && ! form.hidden ) {
				radio.checked = true;
				label();
			}
			signup.scrollIntoView( { behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' } );
			signup.classList.remove( 'is-flash' );
			void signup.offsetWidth; // Restart the highlight.
			signup.classList.add( 'is-flash' );
			window.setTimeout( () => ( form.hidden ? done.querySelector( 'h3' ) : form.elements.name ).focus( { preventScroll: true } ), reduced.matches ? 0 : 700 );
		} );
		const showErrors = ( errors ) => {
			Object.keys( errors ).forEach( ( key ) => {
				const slot = form.querySelector( '[data-error="' + key + '"]' );
				const field = form.elements[ key ];
				if ( slot ) {
					slot.textContent = errors[ key ];
				}
				if ( field && field.setAttribute ) {
					field.setAttribute( 'aria-invalid', 'true' );
				}
			} );
			const first = Object.keys( errors )[ 0 ];
			if ( first && form.elements[ first ] && form.elements[ first ].focus ) {
				form.elements[ first ].focus();
			}
		};
		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			status.textContent = '';
			form.querySelectorAll( '[data-error]' ).forEach( ( el ) => ( el.textContent = '' ) );
			form.querySelectorAll( '[aria-invalid]' ).forEach( ( el ) => el.removeAttribute( 'aria-invalid' ) );
			const errors = {};
			if ( form.elements.name.value.trim().length < 2 ) {
				errors.name = 'Please enter your name.';
			}
			if ( ! /^[6-9]\d{9}$/.test( phone.value.replace( /\D/g, '' ) ) ) {
				errors.phone = 'Please enter a 10-digit mobile number.';
			}
			if ( Object.keys( errors ).length ) {
				showErrors( errors );
				return;
			}
			const plan = form.querySelector( '[name="plan"]:checked' ).value;
			submit.disabled = true;
			fetch( form.getAttribute( 'data-ajax' ), { method: 'POST', body: new FormData( form ), credentials: 'same-origin' } )
				.then( ( r ) => r.json() )
				.then( ( res ) => {
					if ( res && res.ok ) {
						const text = done.querySelector( '[data-signup-text]' );
						text.textContent = text.getAttribute( 'data-' + plan ) || res.message || '';
						if ( res.first ) {
							done.querySelector( '[data-signup-hello]' ).textContent = 'Thank you, ' + res.first + '.';
						}
						if ( res.ref ) {
							const ref = done.querySelector( '[data-signup-ref]' );
							ref.textContent = 'Request number ' + res.ref + ' · ' + ( res.phone || '' );
							ref.hidden = false;
						}
						form.hidden = true;
						done.hidden = false;
						done.querySelector( 'h3' ).focus();
						window.dataLayer = window.dataLayer || [];
						window.dataLayer.push( { event: 'sign_up', form: 'result_signup', plan } );
					} else {
						status.textContent = ( res && res.message ) || 'Something went wrong.';
						showErrors( ( res && res.errors ) || {} );
					}
				} )
				.catch( () => {
					status.textContent = 'Could not send. Please check your connection, or call / WhatsApp us.';
				} )
				.finally( () => {
					submit.disabled = false;
				} );
		} );
	}

	/* 16. Colleges ----------------------------------------------------------------- *
	 * Listing: sort and (on wide screens) stream, state and type apply on change; on phones the filters open as a sheet.
	 * College page: year buttons, category / quota / branch filters on the closing-ranks table; the “Can I get this
	 * college?” check (same bands as the rank tool: strong ≥ 1.15 × rank, possible ≥ rank, reach ≥ 0.85 × rank;
	 * reserved categories also compete for Open seats); the in-page menu marks the section in view.
	 */
	// Phones and tablets: the filters are a sheet (Filters button → pick → Done). Wider: a sidebar that applies at once.
	const clSheetMode = window.matchMedia( '(max-width: 1023.98px)' );
	document.querySelectorAll( '[data-cl-tools]' ).forEach( ( form ) => {
		const isFilters = form.hasAttribute( 'data-cl-filter-form' );
		const apply = () => {
			if ( ! ( isFilters && clSheetMode.matches ) ) {
				form.requestSubmit();
			}
		};
		form.querySelectorAll( 'select' ).forEach( ( sel ) => sel.addEventListener( 'change', apply ) );
		form.querySelectorAll( 'input[name="stream"]' ).forEach( ( r ) => r.addEventListener( 'change', () => {
			// States and types differ by stream: start them again.
			form.querySelectorAll( 'select' ).forEach( ( sel ) => {
				sel.value = '';
			} );
			apply();
		} ) );
		form.addEventListener( 'submit', ( e ) => {
			// Stream, state and type are the address: /colleges/medical/karnataka/government/.
			const stream = form.querySelector( 'input[name="stream"]:checked' );
			const inPath = [];
			let action = form.action;
			if ( stream && form.dataset.base ) {
				const parts = [ stream.value === 'all' ? '' : stream.value ];
				form.querySelectorAll( 'select[name="state"], select[name="type"]' ).forEach( ( sel ) => {
					parts.push( sel.value ? sel.selectedOptions[ 0 ].dataset.slug : '' );
				} );
				action = form.dataset.base + parts.filter( Boolean ).map( ( p ) => p + '/' ).join( '' );
				inPath.push( 'stream', 'state', 'type' );
			}
			// Keep the address short: drop empty fields and the default sort (and no lone “?”).
			const qs = new URLSearchParams();
			form.querySelectorAll( 'select[name], input[name]' ).forEach( ( el ) => {
				if ( inPath.includes( el.name ) || ! el.value || ( ( el.type === 'radio' || el.type === 'checkbox' ) && ! el.checked ) || ( el.name === 'sort' && el.value === 'asmi' ) ) {
					return;
				}
				qs.append( el.name, el.value );
			} );
			e.preventDefault();
			const q = qs.toString();
			window.location.assign( action.split( '?' )[ 0 ] + ( q ? '?' + q : '' ) );
		} );
	} );
	const clSheet = document.querySelector( '[data-cl-sheet]' );
	if ( clSheet ) {
		const openers = document.querySelectorAll( '[data-cl-open]' );
		const setOpen = ( open ) => {
			clSheet.classList.toggle( 'is-open', open );
			document.documentElement.classList.toggle( 'cl-locked', open );
			openers.forEach( ( b ) => b.setAttribute( 'aria-expanded', open ? 'true' : 'false' ) );
			if ( open ) {
				clSheet.querySelector( '.cl-filters__x' )?.focus();
			}
		};
		openers.forEach( ( b ) => b.addEventListener( 'click', () => setOpen( true ) ) );
		clSheet.querySelectorAll( '[data-cl-close]' ).forEach( ( b ) => b.addEventListener( 'click', () => setOpen( false ) ) );
		document.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'Escape' && clSheet.classList.contains( 'is-open' ) ) {
				setOpen( false );
			}
		} );
		clSheetMode.addEventListener( 'change', () => setOpen( false ) );
		// Once the toolbar scrolls away, a floating Filters button stays at the bottom.
		const bar = document.querySelector( '.cl-tools' );
		const fab = document.querySelector( '.cl-ffab' );
		if ( bar && fab && 'IntersectionObserver' in window ) {
			new IntersectionObserver( ( [ en ] ) => fab.classList.toggle( 'is-shown', ! en.isIntersecting && en.boundingClientRect.top < 0 ) ).observe( bar );
		}
	}

	const cut = document.querySelector( '[data-cut]' );
	if ( cut ) {
		// Each table's rows wait in a <template data-cut-rows>; the matching ones are moved into its tbody.
		const tables = [ ...cut.querySelectorAll( '[data-cut-block]' ) ].map( ( b ) => {
			const tpl = b.querySelector( 'template[data-cut-rows]' );
			return { el: b, body: b.querySelector( 'tbody' ), all: tpl ? [ ...tpl.content.children ] : [ ...b.querySelectorAll( 'tbody tr[data-y]' ) ] };
		} );
		const rows = tables.flatMap( ( t ) => t.all );
		const none = cut.querySelector( '[data-cut-none]' );
		const yearBtns = [ ...cut.querySelectorAll( '[data-cut-year]' ) ];
		const catSel = cut.querySelector( '[data-cut-cat]' );
		const quotaSel = cut.querySelector( '[data-cut-quota]' );
		const seatSel = cut.querySelector( '[data-cut-seat]' ); // General (default), Ladies, Female-only or all seats.

		const find = cut.querySelector( '[data-cut-find]' );
		let year = yearBtns.length ? yearBtns.find( ( b ) => b.getAttribute( 'aria-pressed' ) === 'true' ).getAttribute( 'data-cut-year' ) : ( rows[ 0 ] && rows[ 0 ].dataset.y );
		const apply = () => {
			const cat = catSel ? catSel.value : '';
			const quota = quotaSel ? quotaSel.value : '';
			const term = find ? find.value.trim().toLowerCase() : '';
			const seat = seatSel ? seatSel.value : '';
			let shown = 0;
			tables.forEach( ( t ) => {
				const keep = t.all.filter( ( r ) => r.dataset.y === year && ( ! cat || r.dataset.cat === cat ) && ( ! quota || r.dataset.quota === quota ) && ( '*' === seat || ( r.dataset.seat || '' ) === seat ) && ( ! term || r.dataset.name.includes( term ) ) );
				t.body.replaceChildren( ...keep );
				t.el.hidden = ! keep.length; // A counselling with nothing to show for this choice hides with its heading.
				shown += keep.length;
			} );
			if ( none ) {
				none.hidden = shown > 0;
			}
		};
		yearBtns.forEach( ( b ) => b.addEventListener( 'click', () => {
			year = b.getAttribute( 'data-cut-year' );
			yearBtns.forEach( ( x ) => x.setAttribute( 'aria-pressed', x === b ? 'true' : 'false' ) );
			apply();
		} ) );
		[ catSel, quotaSel, seatSel ].forEach( ( el ) => el && el.addEventListener( 'change', apply ) );
		apply();
		if ( find ) {
			find.addEventListener( 'input', apply );
		}
	}

	const check = document.querySelector( '[data-check]' );
	if ( check ) {
		const form = check.querySelector( '[data-check-form]' );
		const out = check.querySelector( '[data-check-out]' );
		const err = check.querySelector( '[data-check-error]' );
		let data = [];
		try {
			data = JSON.parse( check.getAttribute( 'data-rows' ) || '[]' );
		} catch ( e ) {
			data = [];
		}
		const eng = check.getAttribute( 'data-stream' ) === 'engineering';
		// MHT-CET (Maharashtra CAP): the card asks for the percentile and turns it into a state merit number with the
		// points from the cutoff file, so it compares like a rank (smaller is better).
		let pctMap = [];
		try {
			pctMap = JSON.parse( check.getAttribute( 'data-pct' ) || '[]' );
		} catch ( e ) {
			pctMap = [];
		}
		const toMerit = ( p ) => {
			let prev = null;
			for ( const [ pc, merit ] of pctMap ) {
				if ( pc <= p ) {
					if ( ! prev ) {
						return Math.max( 1, merit );
					}
					const f = prev[ 0 ] > pc ? ( prev[ 0 ] - p ) / ( prev[ 0 ] - pc ) : 0;
					return Math.max( 1, Math.round( prev[ 1 ] + f * ( merit - prev[ 1 ] ) ) );
				}
				prev = [ pc, merit ];
			}
			return pctMap.length ? pctMap[ pctMap.length - 1 ][ 1 ] + 1 : 0;
		};
		const kindSel = check.querySelector( '[data-check-kind]' );
		const kindNow = () => ( form && form.elements.kind ? form.elements.kind.value : 'rank' );
		const checkLabel = check.querySelector( '[data-check-label]' );
		if ( kindSel && form ) {
			kindSel.addEventListener( 'change', () => {
				const cet = 'cet' === kindSel.value;
				if ( checkLabel ) {
					checkLabel.textContent = cet ? 'MHT-CET percentile' : 'JEE Main rank';
				}
				form.elements.rank.placeholder = cet ? 'e.g. 96.5' : 'e.g. 12,500';
				form.elements.rank.setAttribute( 'inputmode', cet ? 'decimal' : 'numeric' );
				form.elements.rank.value = '';
				err.textContent = '';
			} );
		}
		// Large screens: the sticky card never scrolls inside itself. If it is taller than the space under the
		// header, its sticky top goes up (even below zero) so its foot stays 16px above the bottom of the screen.
		const side = check.closest( '.cs-side' );
		const fitSide = () => {
			if ( ! side ) {
				return;
			}
			side.style.removeProperty( '--side-top' );
			const cs = window.getComputedStyle( side );
			if ( 'sticky' !== cs.position ) {
				return;
			}
			const base = parseFloat( cs.top ) || 0;
			const fit = window.innerHeight - side.offsetHeight - 16;
			if ( fit < base ) {
				side.style.setProperty( '--side-top', Math.round( fit ) + 'px' );
			}
		};
		if ( side && 'ResizeObserver' in window ) {
			new ResizeObserver( fitSide ).observe( side );
		}
		window.addEventListener( 'resize', fitSide, { passive: true } );
		fitSide();
		const fmt = ( n ) => Number( n ).toLocaleString( 'en-IN' );
		const esc = ( t ) => String( t ).replace( /[&<>"]/g, ( ch ) => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ ch ] ) );
		if ( form ) {
			form.addEventListener( 'submit', ( event ) => {
				event.preventDefault();
				err.textContent = '';
				const kind = kindNow();
				const cet = 'cet' === kind;
				const typed = String( form.elements.rank.value ).replace( /[\s,%]/g, '' );
				const pct = parseFloat( typed );
				if ( cet && ( ! /^\d{1,3}(\.\d+)?$/.test( typed ) || pct <= 0 || pct > 100 ) ) {
					err.textContent = 'Please enter your MHT-CET percentile, e.g. 96.5 (up to 100).';
					form.elements.rank.focus();
					return;
				}
				const rank = cet ? toMerit( pct ) : parseInt( typed.replace( /\D/g, '' ), 10 );
				if ( ! rank ) {
					err.textContent = cet ? 'The MHT-CET cutoffs are not loaded yet. Please try again later.' : 'Please enter your rank (a whole number).';
					form.elements.rank.focus();
					return;
				}
				const cat = form.elements.cat.value;
				// Best closing rank per course/branch + quota for this category (Open seats count too), for this exam.
				const best = {};
				data.forEach( ( [ name, quota, c, close, k ] ) => {
					if ( ( c !== cat && c !== 'OPEN' ) || ( k || 'rank' ) !== kind ) {
						return;
					}
					const key = name + '|' + quota;
					if ( ! best[ key ] || close > best[ key ].close ) {
						best[ key ] = { name, quota, close };
					}
				} );
				// Only a verdict for the college as a whole: no course / branch list and no closing ranks here
				// (that detail is in the ASMI app, behind the free sign-up).
				let band = -1;
				Object.values( best ).forEach( ( b ) => {
					const x = b.close >= rank * 1.15 ? 3 : ( b.close >= rank ? 2 : ( b.close >= rank * 0.85 ? 1 : 0 ) );
					band = Math.max( band, x );
				} );
				const at = ( cet ? esc( typed ) + ' percentile' : 'rank ' + fmt( rank ) ) + ( cat && 'OPEN' !== cat ? ' (' + esc( cat ) + ')' : '' );
				const msg = band >= 2
					? [ 'yes', 'Good news! You look eligible for this college at ' + at + '.', ( cet ? 'Last year’s MHT-CET CAP cutoffs were within your score' : 'Last year’s closing ranks were above your rank' ) + ' for at least one ' + ( eng ? 'branch' : 'course' ) + ' here.' ]
					: ( 1 === band
						? [ 'maybe', 'You are close. This college is within reach at ' + at + '.', 'Seats like this often open up in the later rounds.' ]
						: [ 'other', 'This one may be a stretch at ' + at + ', but there are good colleges that fit your ' + ( cet ? 'score' : 'rank' ) + '.', 'Every year students find great options they had not thought of.' ] );
				out.innerHTML = '<div class="cs-verdict is-' + msg[ 0 ] + '"><p class="cs-verdict__title">' + msg[ 1 ] + '</p><p class="cs-verdict__text">' + msg[ 2 ] + '</p></div>';
				out.hidden = false;
				const more = check.querySelector( '[data-check-more]' );
				if ( more ) {
					more.hidden = true;
				}
				const help = check.querySelector( '[data-check-help]' );
				if ( help ) {
					help.hidden = false;
				}
				check.classList.add( 'is-done' );
				fitSide();
				// Bring the answer and the sign-up card fully into view if they end below the screen.
				window.requestAnimationFrame( () => {
					const last = help && ! help.hidden ? help : out;
					const below = last.getBoundingClientRect().bottom - ( window.innerHeight - 16 );
					if ( below > 0 ) {
						window.scrollBy( { top: below, behavior: reduced.matches ? 'auto' : 'smooth' } );
					}
				} );
				const helpTitle = check.querySelector( '[data-check-help-title]' );
				if ( helpTitle ) {
					helpTitle.textContent = band >= 1
						? 'See which ' + ( eng ? 'branches' : 'courses' ) + ' you can get here, free.'
						: 'See the colleges that fit ' + ( cet ? esc( typed ) + ' percentile' : 'rank ' + fmt( rank ) ) + ', free.';
				}
				window.dataLayer = window.dataLayer || [];
				window.dataLayer.push( { event: 'college_check', stream: eng ? 'engineering' : 'medical', band } );
			} );
		}
		document.querySelectorAll( 'a[href="#check"]' ).forEach( ( a ) => a.addEventListener( 'click', ( event ) => {
			event.preventDefault();
			check.scrollIntoView( { behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' } );
			check.classList.remove( 'is-flash' );
			void check.offsetWidth;
			check.classList.add( 'is-flash' );
			const input = form && form.elements.rank;
			if ( input ) {
				window.setTimeout( () => input.focus( { preventScroll: true } ), reduced.matches ? 0 : 600 );
			}
		} ) );
	}

	const csNav = document.querySelector( '.cs-nav' );
	if ( csNav ) {
		// Glide to the section (its scroll-margin keeps it below the header and this menu).
		csNav.addEventListener( 'click', ( event ) => {
			const a = event.target.closest( 'a[href^="#"]' );
			const target = a && document.querySelector( a.getAttribute( 'href' ) );
			if ( ! target ) {
				return;
			}
			event.preventDefault();
			target.scrollIntoView( { behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' } );
			window.history.replaceState( null, '', a.getAttribute( 'href' ) );
		} );
	}
	// Stuck under the header: white up to the top, college name and Check my chances shown.
	const csSpy = document.querySelector( '.cs-nav-spy' );
	if ( csNav && csSpy ) {
		const headH = parseInt( getComputedStyle( document.documentElement ).getPropertyValue( '--header-h' ), 10 ) || 88;
		let ticking = false;
		const update = () => {
			ticking = false;
			csNav.classList.toggle( 'is-stuck', csSpy.getBoundingClientRect().top < headH );
		};
		window.addEventListener( 'scroll', () => {
			if ( ! ticking ) {
				ticking = true;
				window.requestAnimationFrame( update );
			}
		}, { passive: true } );
		update();
	}
	if ( csNav && 'IntersectionObserver' in window ) {
		const links = [ ...csNav.querySelectorAll( 'a[href^="#"]' ) ];
		const io = new IntersectionObserver( ( entries ) => {
			entries.forEach( ( en ) => {
				if ( en.isIntersecting ) {
					links.forEach( ( l ) => l.classList.toggle( 'is-on', l.getAttribute( 'href' ) === '#' + en.target.id ) );
				}
			} );
		}, { rootMargin: '-40% 0px -55% 0px' } );
		links.forEach( ( l ) => {
			const t = document.querySelector( l.getAttribute( 'href' ) );
			if ( t ) {
				io.observe( t );
			}
		} );
	}
	/* PDF report (rank result page) --------------------------------------------------- *
	 * The card's button opens the pop-up; the form posts with fetch and the PDF comes back as a file, which is
	 * saved with a temporary link. Errors come back as JSON (422) and show under the fields. No JavaScript:
	 * the form posts normally and the browser downloads the PDF.
	 */
	const report = document.querySelector( '[data-report-modal]' );
	if ( report && typeof report.showModal === 'function' ) {
		const form = report.querySelector( '[data-report-form]' );
		const done = report.querySelector( '[data-report-done]' );
		const status = report.querySelector( '[data-report-status]' );
		const submit = form.querySelector( '[type="submit"]' );
		let lastFile = null;
		const open = () => {
			form.querySelector( '[data-book-time]' ).value = Math.floor( Date.now() / 1000 );
			form.querySelector( '[data-book-page]' ).value = window.location.href.split( '#' )[ 0 ];
			report.showModal();
			const first = form.hidden ? done.querySelector( '[data-report-hello]' ) : form.querySelector( 'input[name="name"]' );
			if ( first ) {
				first.focus();
			}
		};
		document.querySelectorAll( '[data-report-open]' ).forEach( ( b ) => b.addEventListener( 'click', open ) );
		report.addEventListener( 'click', ( event ) => {
			if ( event.target === report || event.target.closest( '[data-report-close]' ) ) {
				report.close();
			}
		} );
		if ( report.hasAttribute( 'data-open-on-load' ) ) {
			open();
		}
		const save = ( file ) => {
			const a = document.createElement( 'a' );
			a.href = URL.createObjectURL( file.blob );
			a.download = file.name;
			document.body.appendChild( a );
			a.click();
			setTimeout( () => {
				URL.revokeObjectURL( a.href );
				a.remove();
			}, 4000 );
		};
		report.querySelector( '[data-report-again]' ).addEventListener( 'click', ( event ) => {
			event.preventDefault();
			if ( lastFile ) {
				save( lastFile );
			}
		} );
		const showErrors = ( errors ) => {
			form.querySelectorAll( '[data-error]' ).forEach( ( el ) => {
				const key = el.getAttribute( 'data-error' );
				el.textContent = errors[ key ] || '';
				const input = form.querySelector( '[name="' + key + '"]' );
				if ( input ) {
					input.setAttribute( 'aria-invalid', errors[ key ] ? 'true' : 'false' );
				}
			} );
		};
		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			const data = new FormData( form );
			const errors = {};
			if ( String( data.get( 'name' ) || '' ).trim().length < 2 ) {
				errors.name = 'Please enter the student\'s name.';
			}
			if ( ! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( String( data.get( 'email' ) || '' ).trim() ) ) {
				errors.email = 'Please enter a valid email address.';
			}
			if ( ! /^[6-9]\d{9}$/.test( String( data.get( 'phone' ) || '' ).replace( /\D/g, '' ).replace( /^(91|0)(?=\d{10}$)/, '' ) ) ) {
				errors.phone = 'Please enter a 10-digit mobile number.';
			}
			showErrors( errors );
			status.textContent = '';
			if ( Object.keys( errors ).length ) {
				form.querySelector( '[aria-invalid="true"]' ).focus();
				return;
			}
			data.append( 'ajax', '1' );
			submit.setAttribute( 'aria-busy', 'true' );
			fetch( form.getAttribute( 'action' ), { method: 'POST', body: data, credentials: 'same-origin' } )
				.then( ( res ) => {
					const type = res.headers.get( 'Content-Type' ) || '';
					if ( res.ok && type.includes( 'pdf' ) ) {
						return res.blob().then( ( blob ) => ( { blob, name: res.headers.get( 'X-ASMI-File' ) || 'ASMI-report.pdf', token: res.headers.get( 'X-ASMI-Token' ) || '' } ) );
					}
					return res.json().then( ( json ) => Promise.reject( json ) );
				} )
				.then( ( file ) => {
					lastFile = file;
					save( file );
					form.hidden = true;
					done.hidden = false;
					done.querySelector( '[data-report-ref]' ).textContent = file.token ? 'Report number ' + file.token + '. Keep it handy when you talk to your counsellor.' : '';
					done.querySelector( '[data-report-hello]' ).focus();
					window.dataLayer = window.dataLayer || [];
					window.dataLayer.push( { event: 'pdf_report_download' } );
					if ( typeof window.gtag === 'function' ) {
						window.gtag( 'event', 'pdf_report_download' );
					}
				} )
				.catch( ( err ) => {
					showErrors( ( err && err.errors ) || {} );
					status.textContent = ( err && err.message ) || 'Something went wrong. Please try again, or call or WhatsApp us.';
				} )
				.finally( () => submit.removeAttribute( 'aria-busy' ) );
		} );
	}
	/* OTP sign-up (/sign-up/) ---------------------------------------------------------- *
	 * Step 1 sends name, mobile and exam (asmi_otp_send); step 2 checks the 6-digit code (asmi_otp_verify), then
	 * shows the “account ready” panel. Resend after 30 seconds. Server: inc/otp.php.
	 * Login mode (#login, header “Login”, “Log in” link): mobile only, same two steps, “Sign up free” switches back.
	 * Everything marked data-mode-only="signup|login" in the side column follows the mode.
	 */
	const otp = document.querySelector( '[data-otp]' );
	if ( otp ) {
		const form = otp.querySelector( '[data-otp-form]' );
		const steps = otp.querySelectorAll( '[data-otp-step]' );
		const status = otp.querySelector( '[data-otp-status]' );
		const resend = otp.querySelector( '[data-otp-resend]' );
		const timer = otp.querySelector( '[data-otp-timer]' );
		const ajax = otp.getAttribute( 'data-ajax' );
		const side = otp.closest( '.sp__side' ) || otp;
		const verifyBtn = otp.querySelector( '[data-label-login]' );
		let step = 1;
		let tick = null;
		let mode = 'signup';
		const show = ( n ) => {
			step = n;
			steps.forEach( ( el ) => ( el.hidden = String( n ) !== el.getAttribute( 'data-otp-step' ) ) );
		};
		const errors = ( list ) => {
			form.querySelectorAll( '[data-error]' ).forEach( ( el ) => {
				const key = el.getAttribute( 'data-error' );
				el.textContent = list[ key ] || '';
				const input = form.querySelector( '[name="' + key + '"]' );
				if ( input ) {
					input.setAttribute( 'aria-invalid', list[ key ] ? 'true' : 'false' );
				}
			} );
		};
		const post = ( action, extra ) => {
			const data = new FormData( form );
			data.append( 'action', action );
			data.append( 'page', window.location.href.split( '#' )[ 0 ] );
			Object.keys( extra || {} ).forEach( ( k ) => data.append( k, extra[ k ] ) );
			return fetch( ajax, { method: 'POST', body: data, credentials: 'same-origin' } )
				.then( ( res ) => res.json().then( ( json ) => ( res.ok && json.ok ? json : Promise.reject( json ) ) ) );
		};
		const countdown = () => {
			let left = 30;
			resend.disabled = true;
			clearInterval( tick );
			timer.textContent = '(' + left + 's)';
			tick = setInterval( () => {
				left -= 1;
				timer.textContent = left > 0 ? '(' + left + 's)' : '';
				if ( left <= 0 ) {
					clearInterval( tick );
					resend.disabled = false;
				}
			}, 1000 );
		};
		const busy = ( on ) => form.querySelectorAll( '.otp__btn' ).forEach( ( b ) => ( on ? b.setAttribute( 'aria-busy', 'true' ) : b.removeAttribute( 'aria-busy' ) ) );
		const fail = ( err ) => {
			errors( ( err && err.errors ) || {} );
			status.textContent = ( err && err.message ) || 'Something went wrong. Please try again, or call or WhatsApp us.';
		};
		const sendCode = () => {
			busy( true );
			status.textContent = '';
			return post( 'asmi_otp_send' )
				.then( ( res ) => {
					show( 2 );
					otp.querySelector( '[data-otp-sent]' ).textContent = res.message;
					const test = otp.querySelector( '[data-otp-test]' );
					if ( test && res.test_code ) {
						test.hidden = false;
						test.querySelector( '[data-otp-test-code]' ).textContent = res.test_code;
					}
					countdown();
					form.querySelector( '[name="otp"]' ).focus();
				} )
				.catch( fail )
				.finally( () => busy( false ) );
		};
		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			if ( 1 === step ) {
				const list = {};
				if ( 'signup' === mode && form.name.value.trim().length < 2 ) {
					list.name = 'Please enter the student\'s name.';
				}
				if ( ! /^[6-9]\d{9}$/.test( form.phone.value.replace( /\D/g, '' ).replace( /^(91|0)(?=\d{10}$)/, '' ) ) ) {
					list.phone = 'Please enter a 10-digit mobile number.';
				}
				errors( list );
				if ( Object.keys( list ).length ) {
					form.querySelector( '[aria-invalid="true"]' ).focus();
					return;
				}
				sendCode();
				return;
			}
			const code = form.otp.value.replace( /\D/g, '' );
			if ( 6 !== code.length ) {
				errors( { otp: 'Please enter the 6-digit code.' } );
				form.otp.focus();
				return;
			}
			busy( true );
			status.textContent = '';
			post( 'asmi_otp_verify' )
				.then( ( res ) => {
					clearInterval( tick );
					form.hidden = true;
					const done = otp.querySelector( '[data-otp-done]' );
					done.hidden = false;
					const hello = done.querySelector( '[data-otp-hello]' );
					const first = res.first ? ', ' + res.first : '';
					hello.textContent = res.login ? 'Welcome back' + first : 'Welcome' + first + '. Your free account is ready';
					hello.focus();
					const ev = res.login ? 'app_login' : 'app_signup_free';
					window.dataLayer = window.dataLayer || [];
					window.dataLayer.push( { event: ev } );
					if ( typeof window.gtag === 'function' ) {
						window.gtag( 'event', ev );
					}
				} )
				.catch( fail )
				.finally( () => busy( false ) );
		} );
		const setMode = ( next, focus ) => {
			mode = 'login' === next ? 'login' : 'signup';
			otp.setAttribute( 'data-mode', mode );
			form.mode.value = mode;
			side.querySelectorAll( '[data-mode-only]' ).forEach( ( el ) => ( el.hidden = mode !== el.getAttribute( 'data-mode-only' ) ) );
			const label = verifyBtn.getAttribute( 'data-label-' + mode );
			verifyBtn.querySelectorAll( '.roll__a, .roll__b' ).forEach( ( el ) => ( el.textContent = label ) );
			clearInterval( tick );
			status.textContent = '';
			errors( {} );
			form.hidden = false;
			otp.querySelector( '[data-otp-done]' ).hidden = true;
			show( 1 );
			if ( focus ) {
				( 'login' === mode ? form.phone : form.name ).focus( { preventScroll: true } );
			}
		};
		const fromHash = () => ( '#login' === window.location.hash ? 'login' : 'signup' );
		setMode( fromHash(), false );
		// The form sits in a sticky column, so a plain #signup jump does not move the page: scroll to the top of
		// the sign-up section instead, then put the cursor in the first field.
		const toForm = ( next ) => {
			setMode( next, false );
			const top = ( otp.closest( '.sp' ) || otp ).getBoundingClientRect().top + window.scrollY;
			window.scrollTo( { top: Math.max( 0, top ), behavior: reduced.matches ? 'auto' : 'smooth' } );
			setTimeout( () => ( 'login' === mode ? form.phone : form.name ).focus( { preventScroll: true } ), reduced.matches ? 0 : 600 );
		};
		window.addEventListener( 'hashchange', () => {
			if ( fromHash() !== mode ) {
				toForm( fromHash() );
			}
		} );
		document.addEventListener( 'click', ( event ) => {
			const link = event.target.closest( 'a[href*="#signup"], a[href*="#login"]' );
			if ( ! link || link.hasAttribute( 'data-otp-mode' ) || link.pathname !== window.location.pathname ) {
				return;
			}
			event.preventDefault();
			const next = '#login' === link.hash ? 'login' : 'signup';
			history.replaceState( null, '', 'login' === next ? '#login' : window.location.pathname + window.location.search );
			toForm( next );
		} );
		side.querySelectorAll( '[data-otp-mode]' ).forEach( ( link ) => link.addEventListener( 'click', ( event ) => {
			event.preventDefault();
			const next = link.getAttribute( 'data-otp-mode' );
			const phone = form.phone.value;
			history.replaceState( null, '', 'login' === next ? '#login' : window.location.pathname + window.location.search );
			setMode( next, true );
			form.phone.value = phone;
		} ) );
		resend.addEventListener( 'click', () => {
			form.otp.value = '';
			sendCode();
		} );
		otp.querySelector( '[data-otp-change]' ).addEventListener( 'click', () => {
			clearInterval( tick );
			status.textContent = '';
			errors( {} );
			show( 1 );
			form.phone.focus();
		} );
	}

	/* 20. Inner pages: FAQs filter, results by year, maps, news filters ------------------- */
	// FAQs page: category chips and search (everything shows without JavaScript).
	document.querySelectorAll( '[data-faqs]' ).forEach( ( box ) => {
		const chips = [ ...box.querySelectorAll( '[data-faq-cat]' ) ];
		const groups = [ ...box.querySelectorAll( '[data-faq-group]' ) ];
		const search = box.querySelector( '[data-faq-search]' );
		const empty = box.querySelector( '[data-faq-empty]' );
		let cat = '';
		const apply = () => {
			const words = ( search.value || '' ).trim().toLowerCase().split( /\s+/ ).filter( Boolean );
			let shown = 0;
			groups.forEach( ( g ) => {
				let inGroup = 0;
				g.querySelectorAll( '[data-faq]' ).forEach( ( item ) => {
					const text = item.textContent.toLowerCase();
					const ok = ( ! cat || g.getAttribute( 'data-faq-group' ) === cat ) && words.every( ( w ) => text.includes( w ) );
					item.hidden = ! ok;
					if ( ok && words.length ) {
						item.open = inGroup === 0 && shown === 0;
					}
					inGroup += ok ? 1 : 0;
				} );
				g.hidden = ! inGroup;
				shown += inGroup;
			} );
			empty.hidden = shown > 0;
		};
		chips.forEach( ( chip ) => chip.addEventListener( 'click', () => {
			cat = chip.getAttribute( 'data-faq-cat' );
			chips.forEach( ( c ) => c.setAttribute( 'aria-pressed', c === chip ? 'true' : 'false' ) );
			apply();
		} ) );
		search.addEventListener( 'input', apply );
	} );

	// Success stories: results table by year.
	document.querySelectorAll( '[data-results]' ).forEach( ( box ) => {
		const btns = [ ...box.querySelectorAll( '[data-year]' ) ];
		btns.forEach( ( btn ) => btn.addEventListener( 'click', () => {
			const y = btn.getAttribute( 'data-year' );
			btns.forEach( ( b ) => b.setAttribute( 'aria-pressed', b === btn ? 'true' : 'false' ) );
			box.querySelectorAll( '[data-row-year]' ).forEach( ( row ) => ( row.hidden = !! y && row.getAttribute( 'data-row-year' ) !== y ) );
		} ) );
	} );

	// Contact: an office map loads only when asked for (keeps the page fast).
	document.addEventListener( 'click', ( event ) => {
		const btn = event.target.closest( '.co-office__map-btn' );
		if ( ! btn ) {
			return;
		}
		const box = btn.closest( '[data-map]' );
		const frame = document.createElement( 'iframe' );
		frame.src = box.getAttribute( 'data-map' );
		frame.title = box.getAttribute( 'data-map-title' ) || 'Map';
		frame.loading = 'lazy';
		frame.referrerPolicy = 'no-referrer-when-downgrade';
		box.classList.add( 'is-open' );
		box.replaceChildren( frame );
	} );

	// News: changing a filter shows the list straight away.
	document.querySelectorAll( '[data-autosubmit]' ).forEach( ( sel ) => sel.addEventListener( 'change', () => sel.form.submit() ) );
	document.querySelectorAll( '.nw__go' ).forEach( ( b ) => ( b.hidden = true ) );
	/* 21. Exam calendar: List / Calendar views ------------------------------------------- *
	 * The Calendar view waits in a <template> (it is large: a grid and a list per month) and is built the first
	 * time it is opened, so the page itself stays light.
	 */
	document.querySelectorAll( '[data-ec-view]' ).forEach( ( sw ) => {
		const root = sw.closest( 'section' );
		const btns = sw.querySelectorAll( '[data-ec-view-set]' );
		// Centre a month in its strip without moving the page.
		const centre = ( m, smooth ) => {
			const strip = m.closest( '.ecal__months' );
			strip.scrollTo( { left: m.parentElement.offsetLeft - ( strip.clientWidth - m.offsetWidth ) / 2, behavior: smooth ? 'smooth' : 'auto' } );
		};
		// Months: the strip, the arrows either side, and a tap on a day.
		const setupCal = ( cal ) => {
			const mons = [ ...cal.querySelectorAll( '[data-ecal-go]' ) ];
			const pages = cal.querySelectorAll( '[data-ecal-month]' );
			const steps = cal.querySelectorAll( '[data-ecal-step]' );
			const arrows = ( at ) => {
				steps[ 0 ].disabled = 0 === at;
				steps[ 1 ].disabled = mons.length - 1 === at;
			};
			const go = ( key ) => {
				let at = 0;
				mons.forEach( ( m, i ) => {
					const on = m.dataset.ecalGo === key;
					m.setAttribute( 'aria-pressed', String( on ) );
					if ( on ) {
						at = i;
						centre( m, true );
					}
				} );
				pages.forEach( ( p ) => ( p.hidden = p.dataset.ecalMonth !== key ) );
				arrows( at );
			};
			mons.forEach( ( m ) => m.addEventListener( 'click', () => go( m.dataset.ecalGo ) ) );
			cal.addEventListener( 'click', ( ev ) => {
				const day = ev.target.closest( '.ecal__day[data-ecal-day]' );
				if ( ! day ) return;
				const page = day.closest( '[data-ecal-month]' );
				const items = page.querySelectorAll( '.ecal-ag[data-ecal-day="' + day.dataset.ecalDay + '"]' );
				page.querySelectorAll( '.ecal-ag.is-picked' ).forEach( ( el ) => el.classList.remove( 'is-picked' ) );
				items.forEach( ( el ) => el.classList.add( 'is-picked' ) );
				if ( items[ 0 ] ) items[ 0 ].scrollIntoView( { block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' } );
			} );
			steps.forEach( ( b ) => b.addEventListener( 'click', () => {
				const at = mons.findIndex( ( m ) => 'true' === m.getAttribute( 'aria-pressed' ) );
				const next = mons[ at + Number( b.dataset.ecalStep ) ];
				if ( next ) go( next.dataset.ecalGo );
			} ) );
			const first = mons.find( ( m ) => 'true' === m.getAttribute( 'aria-pressed' ) ) || mons[ 0 ];
			if ( first ) {
				arrows( mons.indexOf( first ) );
			}
		};
		let built = false;
		const build = () => {
			if ( built ) return;
			built = true;
			const tpl = root.querySelector( 'template[data-ecal-tpl]' );
			if ( tpl ) {
				tpl.replaceWith( tpl.content );
			}
			const cal = root.querySelector( '[data-ecal]' );
			if ( cal ) setupCal( cal );
		};
		const show = ( view, remember ) => {
			if ( 'calendar' === view ) build();
			btns.forEach( ( b ) => b.setAttribute( 'aria-pressed', String( b.dataset.ecViewSet === view ) ) );
			root.querySelectorAll( '[data-ec-pane]' ).forEach( ( p ) => ( p.hidden = p.dataset.ecPane !== view ) );
			if ( 'calendar' === view ) {
				root.querySelectorAll( '[data-ec-pane="calendar"] [data-reveal]' ).forEach( ( el ) => el.classList.add( 'is-in' ) );
				const on = root.querySelector( '.ecal__mon[aria-pressed="true"]' );
				if ( on ) centre( on, false );
			}
			if ( remember ) {
				try { localStorage.setItem( 'asmiEcView', view ); } catch ( e ) {}
			}
		};
		sw.hidden = false;
		btns.forEach( ( b ) => b.addEventListener( 'click', () => show( b.dataset.ecViewSet, true ) ) );
		let saved = 'list';
		try { saved = localStorage.getItem( 'asmiEcView' ) || 'list'; } catch ( e ) {}
		if ( '#calendar-view' === location.hash ) saved = 'calendar';
		if ( 'calendar' === saved ) show( 'calendar', false );
	} );
	/* 22. Marquees ------------------------------------------------------------------------- *
	 * A strip loops seamlessly with a second copy of its list. The copy is added just before the strip scrolls into
	 * view (it is not in the page as sent, which keeps the page light), and the strip moves from then on, so both
	 * copies start together.
	 */
	const marquees = document.querySelectorAll( '.marquee' );
	const loopMarquee = ( m ) => {
		if ( m.dataset.loop ) return;
		m.dataset.loop = '1';
		const track = m.querySelector( '.marquee__track' );
		if ( ! track || m.querySelectorAll( '.marquee__track' ).length > 1 ) return;
		const copy = track.cloneNode( true );
		copy.setAttribute( 'aria-hidden', 'true' );
		copy.querySelectorAll( 'a, button, [tabindex]' ).forEach( ( el ) => el.setAttribute( 'tabindex', '-1' ) );
		m.appendChild( copy );
	};
	if ( 'IntersectionObserver' in window ) {
		const io = new IntersectionObserver( ( entries ) => entries.forEach( ( e ) => {
			if ( e.isIntersecting ) {
				loopMarquee( e.target );
				io.unobserve( e.target );
			}
		} ), { rootMargin: '400px 0px' } );
		marquees.forEach( ( m ) => io.observe( m ) );
	} else {
		marquees.forEach( loopMarquee );
	}
} )();
